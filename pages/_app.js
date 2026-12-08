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

// import { GoogleTagManager } from '@next/third-parties/google'

const themes = extendTheme(theme);
//const gtmid = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS;

function MyApp({ Component, pageProps }) {
    return (
            <Provider>
                <ChakraProvider theme={themes}>
                    {/* <GoogleTagManager gtmId={gtmid} /> */}
                    <Component {...pageProps} />
                </ChakraProvider>
            </Provider>
    );
}

export default MyApp;
