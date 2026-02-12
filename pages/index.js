import Layout from '../components/layout-home';
import CustomHead from '../components/CustomHead';
import Hero from '../components/home/Hero';
import Triple from '../components/home/Triple';
import Subscribe from '../components/home/Subscribe';
import { getBlocks } from '../lib/notion';

import { home as homeConfig } from '../config/config'

export async function getStaticProps({ locale }) {
    try {
        const pageIdEn = homeConfig.english.notionPageId;
        const pageIdTr = homeConfig.turkish.notionPageId;
        const pageId = locale === 'en' ? pageIdEn : locale === 'tr' ? pageIdTr : 'lang error';
        const response = await getBlocks(pageId);

        return {
            props: {
                results: response,
                locale,
                pageId,
            },
            revalidate: 30,
        };
    } catch (error) {
        console.error('Failed to fetch home content from Notion:', error);
        return { notFound: true, revalidate: 30 };
    }
}

export default function Home(props) {
    return (
        <Layout>
            <CustomHead pageName={props.locale === 'en' ? homeConfig.english : homeConfig.turkish} locale={props.locale} />
            <Hero motto={props.results.results[0].paragraph.rich_text[0].text.content} />
            <Triple
                sanghatitle={props.results.results[1].heading_2.rich_text[0].text.content}
                qigongtitle={props.results.results[3].heading_2.rich_text[0].text.content}
                tqhtitle={props.results.results[5].heading_2.rich_text[0].text.content}
                sanghatext={props.results.results[2].paragraph.rich_text[0].text.content}
                qigongtext={props.results.results[4].paragraph.rich_text[0].text.content}
                tqhtext={props.results.results[6].paragraph.rich_text[0].text.content}
            />
            <Subscribe />
        </Layout>
    );
}
