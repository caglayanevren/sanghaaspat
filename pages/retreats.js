import { getPage, getBlocks } from '../lib/notion';
import Layout from '../components/layout';
import CustomHead from '../components/CustomHead';
import Band from '../components/Band';
import RetreatForm from '../components/retreat/retreat-form';
import FirstSection from '../components/retreat/FirstSection';
import { Link, Flex, VStack, Box, Heading, Text, Container, Button } from '@chakra-ui/react';

import { retreats as retreatsConfig } from '../config/config';

export async function getStaticProps({ locale }) {
    try {
        const pageIdEn = retreatsConfig.english.notionPageId;
        const pageIdTr = retreatsConfig.turkish.notionPageId;

        const pageId = locale === 'en' ? pageIdEn : locale === 'tr' ? pageIdTr : 'lang error';

        const pageresponse = await getPage(pageId);
        const blockresponse = await getBlocks(pageId);

        const sectionContents = [];
        const sectionContentLength = blockresponse.results.length;

        for (let i = 0; i < sectionContentLength; i++) {
            sectionContents.push(blockresponse.results[i].paragraph.rich_text[0].text.content);
        }

        return {
            props: {
                results: pageresponse,
                contents: sectionContents,
                locale,
                pageId,
            },
            revalidate: 30,
        };
    } catch (error) {
        console.error('Failed to fetch retreats page content from Notion:', error);
        return { notFound: true, revalidate: 30 };
    }
}

export default function About(props) {
    return (
        <Layout>
            {/* {console.log('Results: ', props.results)} */}
            {/* {console.log('Contents: ', props.contents)} */}
            <CustomHead pageName={props.locale === 'en' ? retreatsConfig.english : retreatsConfig.turkish} locale={props.locale} />
            <Band />
            <FirstSection title={props.results.properties.Title.title[0].text.content} contents={props.contents} />
            <Container maxW="container.xl">
                <RetreatForm />
            </Container>
        </Layout>
    );
}
