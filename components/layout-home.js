import NavBar from './navbar/Navbar';
import { Box } from '@chakra-ui/react';
import Footer from './Footer';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { GoogleTagManager } from '@next/third-parties/google'

export default function Layout({ children }) {
    const router = useRouter();
    const site = process.env.NEXT_PUBLIC_SITE_URL ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '') : null;
    const { locale } = router;
    const l = locale === 'en' ? '' : '/tr';
    const derivedCanonical = (site ? `${site}${l}${router.asPath.split('?')[0]}` : null);
    //const gtmid = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS;

    return (
        <>
            <Head>
                {derivedCanonical && <link rel="canonical" href={derivedCanonical} />}
                <GoogleTagManager gtmId="G-D4C9JXL36Z" />
            </Head>

            <NavBar
                position={{ base: 'absolute', md: 'relative' }}
                zIndex={3}
                pb={8}
            />
            <Box
                id="main"
                minHeight={{
                    base: 'calc(100vh - 120px)',
                    md: 'calc(100vh - 180px)',
                }}
            >
                {children}
            </Box>
            <Footer />
        </>
    );
}
