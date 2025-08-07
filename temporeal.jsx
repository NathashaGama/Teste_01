import { useState, useEffect, useRef } from 'react';
import {View} from 'react-native';
import { styles } from './styles';
import MapView, { Marker } from 'react-native-maps';

import{
    requestForegroundPermissionsAsync,
    getCurrentPositionAsync,
    watchPositionAsync,
    LocationAccuracy,
} from 'expo-location';

export default function TempoReal(){
    const [location, setLocation] = useState(null);
    const mapRef = useRef(null);

    async function requestLocationPermissions(){
        const {grated} = await requestForegroundPermissionsAsync();
        
        if (grated){
            const currentPosition = await getCurrentPositionAsync();
            setLocation(currentPosition);
            console.log('Localização atual: ', currentPosition);
        }
    }

    useEffect(()=> {
        requestLocationPermissions();
    }, []);

    useEffect(()=> {
        const subscribe = async() => {
            await watchPositionAsync(
                {
                    accuracy: LocationAccuracy.Highest,
                    timeInterval: 1000,
                    distanceInterval: 1,
                },
                (response)=> {
                    console.log('Nova localização: ', response);
                    setLocation(response);
                    mapRef.current?.animateCamera({
                        pitch: 70,
                        center: response.coords,
                    });
                }
            );
        };
        subscribe();
    },[]);
    return(
        <View style= {styles.container}>
            {location && (
                <MapView
                ref={mapRef}
                style={styles.map}
                mapType="standard"
                showsBuildings={true}
                initialRegion={{
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                }}
                >
                <Marker
                coordinate={{
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                }}
                />
                </MapView>
            )}
        </View>
    );  
}