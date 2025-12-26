import NavBar from './navbar/Navbar';
import {
    Link,
    Flex,
    VStack,
    Box,
    Heading,
    Text,
    Container,
    Button,
    Wrap,
} from '@chakra-ui/react';
import Footer from './Footer';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function Layout({ children }) {
    const router = useRouter();
    const site = process.env.NEXT_PUBLIC_SITE_URL ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '') : null;
    const { locale } = router;
    const l = locale === 'en' ? '' : '/tr';
    const derivedCanonical = (site ? `${site}${l}${router.asPath.split('?')[0]}` : null);


    return (
        <>
            <Head>
                {derivedCanonical && <link rel="canonical" href={derivedCanonical} />}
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
