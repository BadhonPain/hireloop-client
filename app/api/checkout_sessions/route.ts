import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

import { auth } from '@/lib/auth'
import { fetchSeekerApplications } from '@/lib/hireloop-api'
import { stripe } from '@/lib/stripe'

const PLAN_PRICE_IDS = {
    pro: 'price_1UkB6DAGY4FBupk395CbSwQf',
    premium: 'price_1UkB6DAGY4FBupk3c3V2eNOM',
} as const

type CheckoutPlan = keyof typeof PLAN_PRICE_IDS

function isCheckoutPlan(value: unknown): value is CheckoutPlan {
    return typeof value === 'string' && value in PLAN_PRICE_IDS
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
        if (role !== 'seeker') {
            return NextResponse.json(
                { error: 'Only job seeker accounts can purchase these plans.' },
                { status: 403 }
            )
        }

        const userId = userSession.user.id
        const seeker = await fetchSeekerApplications(userId)
        if (seeker.plan !== 'free') {
            return NextResponse.json(
                {
                    error:
                        'You already have a paid plan. Contact support to change your subscription.',
                },
                { status: 409 }
            )
        }

        const session = await stripe.checkout.sessions.create({
            line_items: [
                {
                    price: PLAN_PRICE_IDS[plan],
                    quantity: 1,
                },
            ],
            mode: 'subscription',
            success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/dashboard/seeker/billing`,
            client_reference_id: userId,
            customer_email: userSession.user.email || undefined,
            metadata: {
                plan,
                userId,
            },
            subscription_data: {
                metadata: {
                    plan,
                    userId,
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
