import Layout from '../../components/layout';
import Band from '../../components/Band';
import CustomHead from '../../components/CustomHead';
import { Link, Flex, VStack, Box, Spacer, Heading, Text, Container, Button, SimpleGrid, Skeleton, SkeletonCircle, SkeletonText, Icon } from '@chakra-ui/react';
import { imagecontainer, firstSectionContainer } from '../../styles/Events.module.scss';
import PostsGrid from '../../components/posts/posts-grid';
import { getAllPostsFromNotion } from '../../services/events';
import { Interval, DateTime } from 'luxon';

import { events as eventsConfig } from '../../config/config'

export async function getStaticProps({ locale }) {
    try {
        const allPosts = await getAllPostsFromNotion();
        const posts = allPosts.filter((p) => p.language === locale)
                            .filter((a) => a.published === true)
                            .sort((a,b) => DateTime.fromFormat(b.startDate, 'y-LL-dd', {locale: b.language}).valueOf() - DateTime.fromFormat(a.startDate, 'y-LL-dd', {locale: a.language}).valueOf());
        return {
            props: {
                locale,
                posts,
            },
            revalidate: 30,
        };
    } catch (error) {
        console.error('Failed to fetch event list from Notion:', error);
        return {
            props: {
                locale,
                posts: [],
            },
            revalidate: 30,
        };
    }
}

export default function Events(props) {
    return (
        <Layout>
            {/* {console.log("props.locale:", props.locale)} */}
            <CustomHead pageName={props.locale === 'en' ? eventsConfig.english : eventsConfig.turkish} locale={props.locale} />
            <Band />
            <Flex w={'full'} className={firstSectionContainer} paddingBottom={12} paddingTop={8} id="events">
                <VStack w={'full'} spacing={12}>
                    <Container maxW="container.xl">
                        <PostsGrid allPosts={props.posts} />
                    </Container>
                </VStack>
            </Flex>
        </Layout>
    )
}
