import { useEffect, useRef } from 'react';
import { Loader } from '@googlemaps/js-api-loader';

export default function GoogleMaps({ apikey, ...props }) {
    const googlemap = useRef(null);

    useEffect(() => {
        const loader = new Loader({
            apiKey: apikey,
            version: 'weekly',
        });
        let map;
        loader.load().then(async () => {
            const mapId= process.env.siteTitle + "_map";
            const google = window.google;
            const myLatLng = { lat: 36.9888899646976, lng: 27.31811194687439 };
            const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");
            map = new google.maps.Map(googlemap.current, {
                center: myLatLng,
                zoom: 13,
                mapTypeId: google.maps.MapTypeId.HYBRID,
                fullscreenControl: false, // remove the top-right button
                mapTypeControl: true, // remove the top-left buttons
                streetViewControl: false, // remove the pegman
                zoomControl: true, // remove the bottom-right buttons
                mapId
            });
            const image = document.createElement("img");
	        image.src = "/sangha-aspat-logo.png";
            new google.maps.marker.AdvancedMarkerElement({
                position: myLatLng,
                map,
                content: image,
                title: process.env.siteTitle,
            });
        });
    });

    return <div className={props.className} id="map" ref={googlemap} />;
}
