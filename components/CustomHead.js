import Head from 'next/head';

export default function CustomHead({ pageName, locale, ...props }) {
    return (
        <Head>
            <title>
                {locale == 'en'
                    ? `${process.env.siteTitle} | ${pageName.title}`
                    : `${process.env.siteTitle} | ${pageName.title}`}
            </title>
            <meta
                name="description"
                content={
                    locale == 'en'
                        ? `${pageName.desc}`
                        : `${pageName.desc}`
                }
            />
            <link rel="icon" href="/favicon.ico" />
            <meta
                name="og:title"
                content={
                    locale == 'en'
                        ? `${process.env.siteTitle} | ${pageName.title}`
                        : `${process.env.siteTitle} | ${pageName.title}`
                }
            />
            <meta
                name="og:description"
                content={
                    locale == 'en'
                        ? `${pageName.desc}`
                        : `${pageName.desc}`
                }
            />
            <meta name="og:image" content="/SanghaAspat.png" />
            <meta name="og:url" content="https://sanghaaspat.com/" />
            <meta name="og:site_name" content="Sangha Aspat" />
            <meta
                name="og:locale"
                content={locale == 'en' ? 'en_GB' : 'tr_TR'}
            />
            <meta name="og:type" content="website" />
        </Head>
    );
}
