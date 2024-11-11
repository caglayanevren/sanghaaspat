/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
    reactStrictMode: true,
    i18n: {
        locales: ['en', 'tr'],
        defaultLocale: 'en',
        localeDetection: false,
    },
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'www.notion.so',
            },
            {
                protocol: 'https',
                hostname: 's3-us-west-2.amazonaws.com',
            },
            {
                protocol: 'https',
                hostname: 'lh3.googleusercontent.com',
            },
        ],
    },
    trailingSlash: true,
    webpack: (config, { webpack }) => {
        config.module.rules.push({
            test: /\.svg$/,
            use: ['@svgr/webpack'],
        });
        config.plugins.push(
                new webpack.ContextReplacementPlugin(/\/keyv\//, (data) => {
                    delete data.dependencies[0].critical;
                    return data;
                })
            );

        return config;
    },
    async rewrites() {
        return [
            {
                source: '/tr/sangha-hakkinda',
                destination: '/tr/about-sangha',
                locale: false,
            },
            {
                source: '/tr/qigong-dersleri',
                destination: '/tr/qigong-classes',
                locale: false,
            },
            {
                source: '/tr/qimasaj',
                destination: '/tr/qimassage',
                locale: false,
            },
            {
                source: '/tr/etkinlikler',
                destination: '/tr/events',
                locale: false,
            },
            {
                source: '/tr/etkinlikler/:slug',
                destination: '/tr/events/:slug',
                locale: false,
            },
            {
                source: '/tr/inziva',
                destination: '/tr/retreats',
                locale: false,
            },
            {
                source: '/tr/yorumlar',
                destination: '/tr/reviews',
                locale: false,
            },
            {
                source: '/tr/iletisim',
                destination: '/tr/contact',
                locale: false,
            },
        ];
    },
    env: {
        NEXT_PUBLIC_GOOGLE_ANALYTICS: 'G-D4C9JXL36Z',
        NEXT_PUBLIC_GOOGLEMAP_API_KEY: 'AIzaSyBV6p2zItmGXOYH_4JU85dv6kPj9pzQQ_g',
        NEXT_PUBLIC_MAILCHIMP_URL: 'https://sanghaaspat.us12.list-manage.com/subscribe/post?u=e92bb1d5dd4d92d7e34dfc38a&amp;id=3972369859&amp;f_id=004abee0f0',
        siteTitle: 'Sangha Aspat',
    }
}

module.exports = nextConfig
