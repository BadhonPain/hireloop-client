import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

import { auth } from '@/lib/auth'
import { fetchSeekerApplications, fetchWorkspace } from '@/lib/hireloop-api'
import { stripe } from '@/lib/stripe'

const SEEKER_PLAN_PRICE_IDS = {
    pro: process.env.STRIPE_SEEKER_PRO_PRICE_ID,
    premium: process.env.STRIPE_SEEKER_PREMIUM_PRICE_ID,
}

type CheckoutRole = 'seeker' | 'recruiter'
type CheckoutPlan = 'pro' | 'premium' | 'growth' | 'enterprise'

function isCheckoutPlan(value: unknown): value is CheckoutPlan {
    return (
        value === 'pro' ||
        value === 'premium' ||
        value === 'growth' ||
        value === 'enterprise'
    )
}

function isPlanForRole(
    role: CheckoutRole,
    plan: CheckoutPlan
): boolean {
    return role === 'seeker'
        ? plan === 'pro' || plan === 'premium'
        : plan === 'growth' || plan === 'enterprise'
}

function getPriceId(role: CheckoutRole, plan: CheckoutPlan) {
    if (role === 'seeker') {
        if (plan === 'pro') return SEEKER_PLAN_PRICE_IDS.pro
        if (plan === 'premium') return SEEKER_PLAN_PRICE_IDS.premium
        return undefined
    }

    if (plan === 'growth') return process.env.STRIPE_RECRUITER_PRO_PRICE_ID
    if (plan === 'enterprise') {
        return process.env.STRIPE_RECRUITER_PREMIUM_PRICE_ID
    }
    return undefined
}

export async function POST(request: Request) {
    try {
        const headersList = await headers()
        const origin = new URL(request.url).origin

        const contentType = request.headers.get('content-type') ?? ''
        const wantsJson = contentType.includes('application/json')

        let plan: unknown = null

        if (wantsJson) {
            const body = await request.json().catch(() => null)
            plan = body?.plan
        } else {
            const formData = await request.formData().catch(() => null)
            plan = formData?.get('plan')
        }

        if (!isCheckoutPlan(plan)) {
            return NextResponse.json(
                { error: 'Choose a valid plan before starting checkout.' },
                { status: 400 }
            )
        }

        const userSession = await auth.api.getSession({ headers: headersList })

        if (!userSession?.user) {
            return NextResponse.json(
                { error: 'Sign in before starting checkout.' },
                { status: 401 }
            )
        }

        const role = (userSession.user as { role?: unknown }).role
        if (role !== 'seeker' && role !== 'recruiter') {
            return NextResponse.json(
                { error: 'Only seeker and recruiter accounts can purchase plans.' },
                { status: 403 }
            )
        }

        if (!isPlanForRole(role, plan)) {
            return NextResponse.json(
                { error: 'Choose a plan available for your account type.' },
                { status: 400 }
            )
        }

        const userId = userSession.user.id
        const currentPlan =
            role === 'seeker'
                ? (await fetchSeekerApplications(userId)).plan
                : (await fetchWorkspace(userId)).plan

        if (currentPlan !== 'free') {
            return NextResponse.json(
                {
                    error:
                        'You already have a paid plan. Contact support to change your subscription.',
                },
                { status: 409 }
            )
        }

        const priceId = getPriceId(role, plan)

        if (!priceId) {
            return NextResponse.json(
                { error: `The Stripe price for ${plan} is not configured.` },
                { status: 503 }
            )
        }

        const session = await stripe.checkout.sessions.create({
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            mode: 'subscription',
            success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/dashboard/${role}/billing`,
            client_reference_id: userId,
            customer_email: userSession.user.email || undefined,
            metadata: {
                plan,
                userId,
                role,
            },
            subscription_data: {
                metadata: {
                    plan,
                    userId,
                    role,
                },
            },
            integration_identifier: 'Hireloop_Website_001',
        })

        if (!session.url) {
            throw new Error('Checkout session URL is unavailable')
        }

        if (wantsJson) {
            return NextResponse.json({ url: session.url })
        }

        return NextResponse.redirect(session.url, 303)
    } catch (err) {
        const message = err instanceof Error ? err.message : 'An unexpected error occurred'
        const statusCode =
            typeof err === 'object' && err !== null && 'statusCode' in err &&
            typeof err.statusCode === 'number'
                ? err.statusCode
                : 500
        return NextResponse.json(
            { error: message },
            { status: statusCode }
        )
    }
}
