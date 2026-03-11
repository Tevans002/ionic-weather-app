// import React, { useEffect, useState } from 'react';
// import { 
//   IonContent, 
//   IonHeader, 
//   IonPage, 
//   IonTitle, 
//   IonToolbar, 
//   IonCard, 
//   IonCardHeader, 
//   IonCardSubtitle, 
//   IonCardTitle, 
//   IonCardContent,
//   IonGrid,
//   IonRow,
//   IonCol,
//   IonText,
//   IonIcon,
//   IonSkeletonText
// } from '@ionic/react';
// import { waterOutline, thermometerOutline, leafOutline } from 'ionicons/icons';
// import { db } from '../utility/firebase';
// import { doc, onSnapshot } from 'firebase/firestore';
// import './Tab2.css';

// interface WeatherData {
//   city: string;
//   temp: number;
//   feelsLike: number;
//   humidity: number;
//   pressure: number;
//   description: string;
//   icon: string;
//   windSpeed: number;
//   windDeg?: number;
//   clouds?: number;
//   visibility?: number;
//   country?: string;
//   sunrise?: number;
//   sunset?: number;
//   timezone?: number;
//   lastUpdated?: any;
// }

// const Tab2: React.FC = () => {
//   const [weather, setWeather] = useState<WeatherData | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     // Listen to the specific document we created in Tab 1
//     const docRef = doc(db, "weather", "latest");
    
//     const unsubscribe = onSnapshot(docRef, (docSnap) => {
//       if (docSnap.exists()) {
//         setWeather(docSnap.data() as WeatherData);
//       }
//       setLoading(false);
//     });

//     // Cleanup listener when user leaves the page
//     return () => unsubscribe();
//   }, []);

//   return (
//     <IonPage>
//       <IonHeader>
//         <IonToolbar>
//           <IonTitle>Current Weather</IonTitle>
//         </IonToolbar>
//       </IonHeader>
//       <IonContent fullscreen>
        
//         {loading ? (
//           /* Show loading skeletons if data is still fetching */
//           <div className="ion-padding">
//             <IonSkeletonText animated style={{ width: '80%', height: '20px' }} />
//             <IonSkeletonText animated style={{ width: '100%', height: '150px' }} />
//           </div>
//         ) : weather ? (
//           /* The Weather Card */
//           <IonCard>
//             <div className="weather-header-image" style={{ textAlign: 'center', padding: '20px' }}>
//                {/* OpenWeatherMap Icon */}
//                <img 
//                 src={`https://openweathermap.org/img/wn/${weather.icon}@4x.png`} 
//                 alt="weather icon" 
//                />
//                <h1 style={{ fontSize: '3rem', margin: '0' }}>{weather.temp}°F</h1>
//             </div>

//             <IonCardHeader>
//               <IonCardSubtitle>{weather.description.toUpperCase()}</IonCardSubtitle>
//               <IonCardTitle>{weather.city}</IonCardTitle>
//             </IonCardHeader>

//             <IonCardContent>
//               <IonGrid>
//                 <IonRow>
//                   <IonCol size="6">
//                     <div className="info-item">
//                       <IonIcon icon={waterOutline} />
//                       <IonText> Humidity: {weather.humidity}%</IonText>
//                     </div>
//                   </IonCol>
//                   <IonCol size="6">
//                     <div className="info-item">
//                       <IonIcon icon={leafOutline} />
//                       <IonText> Wind: {weather.windSpeed} mph</IonText>
//                     </div>
//                   </IonCol>
//                 </IonRow>
//               </IonGrid>
//             </IonCardContent>
//           </IonCard>
//         ) : (
//           /* Empty State */
//           <div className="ion-padding ion-text-center" style={{ marginTop: '50px' }}>
//             <IonIcon icon={thermometerOutline} style={{ fontSize: '64px', color: '#ccc' }} />
//             <h3>No Data Found</h3>
//             <p>Go to Tab 1 and search for a city to see the weather here.</p>
//           </div>
//         )}

//       </IonContent>
//     </IonPage>
//   );
// };

// export default Tab2;

//VERSION 2:
// import React, { useEffect, useState } from 'react';
// import { 
//   IonContent, 
//   IonHeader, 
//   IonPage, 
//   IonTitle, 
//   IonToolbar, 
//   IonCard, 
//   IonCardHeader, 
//   IonCardSubtitle, 
//   IonCardTitle, 
//   IonCardContent,
//   IonGrid,
//   IonRow,
//   IonCol,
//   IonText,
//   IonIcon,
//   IonSkeletonText,
//   useIonRouter
// } from '@ionic/react';
// import { waterOutline, thermometerOutline, leafOutline } from 'ionicons/icons';
// import { db } from '../utility/firebase';
// import { doc, onSnapshot, DocumentSnapshot } from 'firebase/firestore';
// import './Tab2.css';

// // Define the shape of our current weather data
// interface CurrentWeather {
//   city: string;
//   temp: number;
//   feelsLike: number;
//   humidity: number;
//   pressure: number;
//   description: string;
//   icon: string;
//   windSpeed: number;
//   country: string;
// }

// // Define the full Firestore document structure
// interface WeatherDocument {
//   current: CurrentWeather;
//   forecast?: any;
//   metadata?: any;
// }

// const Tab2: React.FC = () => {
//   const [weather, setWeather] = useState<CurrentWeather | null>(null);
//   const [loading, setLoading] = useState(true);
//   const router = useIonRouter();

//   useEffect(() => {
//     const docRef = doc(db, "weather", "latest");
    
//     const unsubscribe = onSnapshot(
//       docRef, 
//       (docSnap: DocumentSnapshot) => {
//         if (docSnap.exists()) {
//           // Type assertion to tell TypeScript the shape of our data
//           const data = docSnap.data() as WeatherDocument;
//           setWeather(data.current);
//         } else {
//           setWeather(null);
//         }
//         setLoading(false);
//       },
//       (error) => {
//         console.error("Error listening to weather updates:", error);
//         setLoading(false);
//       }
//     );

//     return () => unsubscribe();
//   }, []);

//   const handleIconClick = () => {
//     router.push('/tab3', 'forward');
//   };

//   return (
//     <IonPage>
//       <IonHeader>
//         <IonToolbar>
//           <IonTitle>Current Weather</IonTitle>
//         </IonToolbar>
//       </IonHeader>
//       <IonContent fullscreen>
        
//         {loading ? (
//           <div className="ion-padding">
//             <IonSkeletonText animated style={{ width: '80%', height: '20px' }} />
//             <IonSkeletonText animated style={{ width: '100%', height: '150px' }} />
//           </div>
//         ) : weather ? (
//           <IonCard>
//             <div className="weather-header-image" style={{ textAlign: 'center', padding: '20px' }}>
//                <div 
//                 onClick={handleIconClick}
//                 style={{ cursor: 'pointer' }}
//                 className="clickable-icon"
//                >
//                  <img 
//                   src={`https://openweathermap.org/img/wn/${weather.icon}@4x.png`} 
//                   alt="weather icon" 
//                  />
//                  <p style={{ fontSize: '0.8rem', color: 'var(--ion-color-medium)' }}>
//                    Click for 5-day forecast
//                  </p>
//                </div>
//                <h1 style={{ fontSize: '3rem', margin: '0' }}>{weather.temp}°F</h1>
//                <p>Feels like: {weather.feelsLike}°F</p>
//             </div>

//             <IonCardHeader>
//               <IonCardSubtitle>{weather.description.toUpperCase()}</IonCardSubtitle>
//               <IonCardTitle>{weather.city}, {weather.country}</IonCardTitle>
//             </IonCardHeader>

//             <IonCardContent>
//               <IonGrid>
//                 <IonRow>
//                   <IonCol size="6">
//                     <div className="info-item">
//                       <IonIcon icon={waterOutline} />
//                       <IonText> Humidity: {weather.humidity}%</IonText>
//                     </div>
//                   </IonCol>
//                   <IonCol size="6">
//                     <div className="info-item">
//                       <IonIcon icon={leafOutline} />
//                       <IonText> Wind: {weather.windSpeed} mph</IonText>
//                     </div>
//                   </IonCol>
//                 </IonRow>
//                 <IonRow>
//                   <IonCol size="12">
//                     <div className="info-item">
//                       <IonText>Pressure: {weather.pressure} hPa</IonText>
//                     </div>
//                   </IonCol>
//                 </IonRow>
//               </IonGrid>
//             </IonCardContent>
//           </IonCard>
//         ) : (
//           <div className="ion-padding ion-text-center" style={{ marginTop: '50px' }}>
//             <IonIcon icon={thermometerOutline} style={{ fontSize: '64px', color: '#ccc' }} />
//             <h3>No Data Found</h3>
//             <p>Go to Tab 1 and search for a city to see the weather here.</p>
//           </div>
//         )}

//       </IonContent>
//     </IonPage>
//   );
// };

// export default Tab2;

import React, { useEffect, useState } from 'react';
import { 
  IonContent, 
  IonHeader, 
  IonPage, 
  IonTitle, 
  IonToolbar, 
  IonCard, 
  IonCardHeader, 
  IonCardSubtitle, 
  IonCardTitle, 
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonText,
  IonIcon,
  IonSkeletonText,
  useIonRouter
} from '@ionic/react';
import { 
  waterOutline, 
  thermometerOutline, 
  leafOutline,
  compassOutline 
} from 'ionicons/icons';
import { db } from '../utility/firebase';
import { doc, onSnapshot, DocumentSnapshot } from 'firebase/firestore';
import './Tab2.css';

// Define the shape of our current weather data (updated with more wind fields)
interface CurrentWeather {
  city: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  description: string;
  icon: string;
  windSpeed: number;
  windDeg?: number; // Wind direction in degrees
  windGust?: number; // Wind gust speed
  country: string;
}

// Define the full Firestore document structure
interface WeatherDocument {
  current: CurrentWeather;
  forecast?: any;
  metadata?: any;
}

const Tab2: React.FC = () => {
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useIonRouter();

  useEffect(() => {
    const docRef = doc(db, "weather", "latest");
    
    const unsubscribe = onSnapshot(
      docRef, 
      (docSnap: DocumentSnapshot) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as WeatherDocument;
          setWeather(data.current);
        } else {
          setWeather(null);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error listening to weather updates:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleWeatherIconClick = () => {
    router.push('/tab3', 'forward');
  };

  const handleWindIconClick = () => {
    router.push('/tab4', 'forward');
  };

  // Helper function to get wind direction from degrees
  const getWindDirection = (degrees: number): string => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Current Weather</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        
        {loading ? (
          <div className="ion-padding">
            <IonSkeletonText animated style={{ width: '80%', height: '20px' }} />
            <IonSkeletonText animated style={{ width: '100%', height: '150px' }} />
          </div>
        ) : weather ? (
          <IonCard>
            <div className="weather-header-image" style={{ textAlign: 'center', padding: '20px' }}>
               <div 
                onClick={handleWeatherIconClick}
                style={{ cursor: 'pointer' }}
                className="clickable-icon"
               >
                 <img 
                  src={`https://openweathermap.org/img/wn/${weather.icon}@4x.png`} 
                  alt="weather icon" 
                 />
                 <p style={{ fontSize: '0.8rem', color: 'var(--ion-color-medium)' }}>
                   Click for 5-day forecast
                 </p>
               </div>
               <h1 style={{ fontSize: '3rem', margin: '0' }}>{weather.temp}°F</h1>
               <p>Feels like: {weather.feelsLike}°F</p>
            </div>

            <IonCardHeader>
              <IonCardSubtitle>{weather.description.toUpperCase()}</IonCardSubtitle>
              <IonCardTitle>{weather.city}, {weather.country}</IonCardTitle>
            </IonCardHeader>

            <IonCardContent>
              <IonGrid>
                <IonRow>
                  <IonCol size="6">
                    <div className="info-item">
                      <IonIcon icon={waterOutline} />
                      <IonText> Humidity: {weather.humidity}%</IonText>
                    </div>
                  </IonCol>
                  <IonCol size="6">
                    {/* Make wind icon clickable */}
                    <div 
                      onClick={handleWindIconClick}
                      style={{ cursor: 'pointer' }}
                      className="info-item clickable-wind"
                    >
                      <IonIcon icon={leafOutline} />
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <IonText>Wind: {weather.windSpeed} mph</IonText>
                        {weather.windDeg && (
                          <IonText style={{ fontSize: '0.7rem', color: 'var(--ion-color-medium)' }}>
                            {getWindDirection(weather.windDeg)} • Click for details
                          </IonText>
                        )}
                      </div>
                    </div>
                  </IonCol>
                </IonRow>
                <IonRow>
                  <IonCol size="12">
                    <div className="info-item">
                      <IonIcon icon={compassOutline} />
                      <IonText>Pressure: {weather.pressure} hPa</IonText>
                    </div>
                  </IonCol>
                </IonRow>
              </IonGrid>
            </IonCardContent>
          </IonCard>
        ) : (
          <div className="ion-padding ion-text-center" style={{ marginTop: '50px' }}>
            <IonIcon icon={thermometerOutline} style={{ fontSize: '64px', color: '#ccc' }} />
            <h3>No Data Found</h3>
            <p>Go to Tab 1 and search for a city to see the weather here.</p>
          </div>
        )}

      </IonContent>
    </IonPage>
  );
};

export default Tab2;