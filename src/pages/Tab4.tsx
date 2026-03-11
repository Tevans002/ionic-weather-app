// import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';
// import ExploreContainer from '../components/ExploreContainer';
// import './Tab4.css';

// const Tab4: React.FC = () => {
//   return (
//     <IonPage>
//       <IonHeader>
//         <IonToolbar>
//           <IonTitle>Wind(Tab 4)</IonTitle>
//         </IonToolbar>
//       </IonHeader>
//       <IonContent fullscreen>
//         <IonHeader collapse="condense">
//           <IonToolbar>
//             <IonTitle size="large">Tab 4</IonTitle>
//           </IonToolbar>
//         </IonHeader>
//         <ExploreContainer name="Tab 4 page" />
//       </IonContent>
//     </IonPage>
//   );
// };

// export default Tab4;

import React, { useEffect, useState } from 'react';
import { 
  IonContent, 
  IonHeader, 
  IonPage, 
  IonTitle, 
  IonToolbar, 
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonSkeletonText,
  IonIcon,
  IonButtons,
  IonBackButton,
  IonBadge,
  useIonToast
} from '@ionic/react';
import { 
  leafOutline, 
  compassOutline,
  speedometerOutline,
  navigateOutline,
  flagOutline,
  warningOutline
} from 'ionicons/icons';
import { db } from '../utility/firebase';
import { doc, onSnapshot, DocumentSnapshot } from 'firebase/firestore';
import './Tab4.css';

// Interface for wind data
interface WindData {
  speed: number;
  deg?: number;
  gust?: number;
  city: string;
  country: string;
}

// Interface for Firebase document
interface WeatherDocument {
  current: {
    windSpeed: number;
    windDeg?: number;
    windGust?: number;
    city: string;
    country: string;
    // Other fields we don't need here
  };
}

const Tab4: React.FC = () => {
  const [windData, setWindData] = useState<WindData | null>(null);
  const [loading, setLoading] = useState(true);
  const [present] = useIonToast();

  useEffect(() => {
    const docRef = doc(db, "weather", "latest");
    
    const unsubscribe = onSnapshot(
      docRef, 
      (docSnap: DocumentSnapshot) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as WeatherDocument;
          setWindData({
            speed: data.current.windSpeed,
            deg: data.current.windDeg,
            gust: data.current.windGust,
            city: data.current.city,
            country: data.current.country
          });
        } else {
          present({
            message: 'No wind data found. Please search for a city first.',
            duration: 3000,
            position: 'bottom',
            color: 'warning',
            buttons: [{ text: 'Dismiss', role: 'cancel' }]
          });
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error listening to wind data:", error);
        present({
          message: 'Failed to load wind data.',
          duration: 3000,
          position: 'bottom',
          color: 'danger',
          buttons: [{ text: 'Dismiss', role: 'cancel' }]
        });
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [present]);

  // Convert wind degrees to cardinal direction
  const getWindDirection = (degrees: number): string => {
    const directions = [
      'North', 'North-Northeast', 'Northeast', 'East-Northeast',
      'East', 'East-Southeast', 'Southeast', 'South-Southeast',
      'South', 'South-Southwest', 'Southwest', 'West-Southwest',
      'West', 'West-Northwest', 'Northwest', 'North-Northwest'
    ];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
  };

  // Get wind arrow rotation style
  const getWindArrowStyle = (degrees: number = 0) => {
    return {
      transform: `rotate(${degrees}deg)`,
      transition: 'transform 0.3s ease'
    };
  };

  // Get Beaufort scale description
  const getBeaufortScale = (speed: number): { description: string; range: string } => {
    if (speed < 1) return { description: 'Calm', range: '< 1 mph' };
    if (speed < 4) return { description: 'Light air', range: '1-3 mph' };
    if (speed < 8) return { description: 'Light breeze', range: '4-7 mph' };
    if (speed < 13) return { description: 'Gentle breeze', range: '8-12 mph' };
    if (speed < 19) return { description: 'Moderate breeze', range: '13-18 mph' };
    if (speed < 25) return { description: 'Fresh breeze', range: '19-24 mph' };
    if (speed < 32) return { description: 'Strong breeze', range: '25-31 mph' };
    if (speed < 39) return { description: 'Near gale', range: '32-38 mph' };
    if (speed < 47) return { description: 'Gale', range: '39-46 mph' };
    if (speed < 55) return { description: 'Strong gale', range: '47-54 mph' };
    if (speed < 64) return { description: 'Storm', range: '55-63 mph' };
    return { description: 'Hurricane force', range: '64+ mph' };
  };

  // Get wind speed color based on intensity
  const getWindSpeedColor = (speed: number): string => {
    if (speed < 8) return 'success'; // Light wind
    if (speed < 19) return 'warning'; // Moderate wind
    if (speed < 39) return 'danger'; // Strong wind
    return 'dark'; // Very strong wind
  };

  if (loading) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonBackButton defaultHref="/tab2" />
            </IonButtons>
            <IonTitle>Wind Details</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent>
          <div className="ion-padding">
            <IonSkeletonText animated style={{ width: '60%', height: '30px' }} />
            <IonCard>
              <IonCardContent>
                <IonSkeletonText animated style={{ width: '100%', height: '200px' }} />
              </IonCardContent>
            </IonCard>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (!windData) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonBackButton defaultHref="/tab2" />
            </IonButtons>
            <IonTitle>Wind Details</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent>
          <div className="ion-padding ion-text-center empty-state">
            <IonIcon icon={warningOutline} className="empty-icon" />
            <h3>No Wind Data</h3>
            <p>Search for a city in Tab 1 to see wind details.</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  const beaufort = getBeaufortScale(windData.speed);
  const windColor = getWindSpeedColor(windData.speed);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tab2" />
          </IonButtons>
          <IonTitle>Wind Details</IonTitle>
        </IonToolbar>
      </IonHeader>
      
      <IonContent>
        <div className="ion-padding">
          <h2 className="wind-title">Wind Conditions for {windData.city}, {windData.country}</h2>
          
          {/* Main Wind Speed Card */}
          <IonCard className="wind-main-card">
            <IonCardContent>
              <IonGrid>
                <IonRow className="ion-justify-content-center">
                  <IonCol size="12" className="ion-text-center">
                    <div className="wind-speed-container">
                      <IonIcon icon={leafOutline} className={`wind-main-icon ${windColor}`} />
                      <div className="wind-speed-value">{windData.speed}</div>
                      <div className="wind-speed-unit">mph</div>
                    </div>
                  </IonCol>
                </IonRow>
                
                <IonRow>
                  <IonCol size="12" className="ion-text-center">
                    <IonBadge color={windColor} className="beaufort-badge">
                      {beaufort.description}
                    </IonBadge>
                    <p className="beaufort-range">{beaufort.range}</p>
                  </IonCol>
                </IonRow>
              </IonGrid>
            </IonCardContent>
          </IonCard>

          {/* Wind Direction Card */}
          {windData.deg !== undefined && (
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>
                  <IonIcon icon={compassOutline} style={{ marginRight: '8px' }} />
                  Wind Direction
                </IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonGrid>
                  <IonRow className="ion-align-items-center">
                    <IonCol size="4" className="ion-text-center">
                      <div className="compass-container">
                        <div className="compass">
                          <div className="compass-north">N</div>
                          <div className="compass-east">E</div>
                          <div className="compass-south">S</div>
                          <div className="compass-west">W</div>
                          <div 
                            className="wind-arrow"
                            style={getWindArrowStyle(windData.deg)}
                          >
                            ▲
                          </div>
                        </div>
                      </div>
                    </IonCol>
                    <IonCol size="8">
                      <div className="direction-details">
                        <div className="direction-cardinal">
                          <IonIcon icon={navigateOutline} />
                          <span className="direction-value">{getWindDirection(windData.deg)}</span>
                        </div>
                        <div className="direction-degrees">
                          <span className="direction-label">From:</span>
                          <span className="direction-value">{windData.deg}°</span>
                        </div>
                        <div className="direction-degrees">
                          <span className="direction-label">Towards:</span>
                          <span className="direction-value">{ (windData.deg + 180) % 360 }°</span>
                        </div>
                      </div>
                    </IonCol>
                  </IonRow>
                </IonGrid>
              </IonCardContent>
            </IonCard>
          )}

          {/* Wind Gust Card */}
          {windData.gust !== undefined && windData.gust > 0 && (
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>
                  <IonIcon icon={speedometerOutline} style={{ marginRight: '8px' }} />
                  Wind Gusts
                </IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonGrid>
                  <IonRow>
                    <IonCol size="6" className="ion-text-center">
                      <div className="gust-container">
                        <div className="gust-value">{windData.gust}</div>
                        <div className="gust-unit">mph</div>
                      </div>
                    </IonCol>
                    <IonCol size="6" className="ion-text-center">
                      <div className="gust-delta">
                        <div className="gust-label">Gust Speed</div>
                        <div className="gust-difference">
                          +{Math.round(windData.gust - windData.speed)} mph
                        </div>
                        <div className="gust-note">above sustained</div>
                      </div>
                    </IonCol>
                  </IonRow>
                </IonGrid>
              </IonCardContent>
            </IonCard>
          )}

          {/* Wind Scale Reference */}
          <IonCard className="info-card">
            <IonCardHeader>
              <IonCardTitle>
                <IonIcon icon={flagOutline} style={{ marginRight: '8px' }} />
                Beaufort Scale Reference
              </IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <IonGrid>
                <IonRow className="scale-header">
                  <IonCol size="4"><strong>Force</strong></IonCol>
                  <IonCol size="4"><strong>Speed (mph)</strong></IonCol>
                  <IonCol size="4"><strong>Description</strong></IonCol>
                </IonRow>
                <IonRow className={`scale-row ${windColor === 'success' ? 'highlight' : ''}`}>
                  <IonCol size="4">0-1</IonCol>
                  <IonCol size="4">{'< 4'}</IonCol>
                  <IonCol size="4">Light</IonCol>
                </IonRow>
                <IonRow className={`scale-row ${windColor === 'warning' ? 'highlight' : ''}`}>
                  <IonCol size="4">2-4</IonCol>
                  <IonCol size="4">4-18</IonCol>
                  <IonCol size="4">Moderate</IonCol>
                </IonRow>
                <IonRow className={`scale-row ${windColor === 'danger' ? 'highlight' : ''}`}>
                  <IonCol size="4">5-7</IonCol>
                  <IonCol size="4">19-38</IonCol>
                  <IonCol size="4">Strong</IonCol>
                </IonRow>
                <IonRow className={`scale-row ${windColor === 'dark' ? 'highlight' : ''}`}>
                  <IonCol size="4">8-12</IonCol>
                  <IonCol size="4">39-73+</IonCol>
                  <IonCol size="4">Storm/Hurricane</IonCol>
                </IonRow>
              </IonGrid>
            </IonCardContent>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Tab4;