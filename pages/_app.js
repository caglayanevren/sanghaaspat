import 'katex/dist/katex.min.css';
import 'prismjs/themes/prism-tomorrow.css';
import 'react-notion-x/src/styles.css';
import '@/styles/app/globals.css';
import '@/styles/app/notion.css';
import '@/styles/app/paginate.css';

import '../styles/globals.scss';
import { ChakraProvider, extendTheme } from '@chakra-ui/react';
import theme from '../styles/theme';
import Provider from '../components/provider';

import Script from 'next/script';

const themes = extendTheme(theme);

function MyApp({ Component, pageProps }) {
    return (
            <Provider>
                <ChakraProvider theme={themes}>
                    {/* Google Analytics */}
                    <Script
                        strategy="afterInteractive"
                        src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS}`}
                    />
                    <Script
                        id="google-analytics"
                        strategy="afterInteractive"
                        dangerouslySetInnerHTML={{
                        __html: `
                            window.dataLayer = window.dataLayer || [];
                            function gtag(){dataLayer.push(arguments);}
                            gtag('js', new Date());
                            gtag('config', '${process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS}', {
                            page_path: window.location.pathname,
                            });
                        `,
                        }}
                    />
                    <Component {...pageProps} />
                </ChakraProvider>
            </Provider>
    );
}

export default MyApp;
