import React from 'react';

const BrowseJobsPage = async ({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) => {

    const search = await searchParams;
    const urlSearch = new URLSearchParams(search as Record<string, string>)
    const query = urlSearch.toString();
    console.log(query);

    return (
        <div>
            <h2>Bom Bola, Khankir Pola !</h2>
        </div>
    );
};

export default BrowseJobsPage;