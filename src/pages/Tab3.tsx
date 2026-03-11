// import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';
// import ExploreContainer from '../components/ExploreContainer';
// import './Tab3.css';

// const Tab3: React.FC = () => {
//   return (
//     <IonPage>
//       <IonHeader>
//         <IonToolbar>
//           <IonTitle>Forecast(Tab3)</IonTitle>
//         </IonToolbar>
//       </IonHeader>
//       <IonContent fullscreen>
//         <IonHeader collapse="condense">
//           <IonToolbar>
//             <IonTitle size="large">Tab 3</IonTitle>
//           </IonToolbar>
//         </IonHeader>
//         <ExploreContainer name="Tab 3 page" />
//       </IonContent>
//     </IonPage>
//   );
// };

// export default Tab3;

// Tab3.tsx

// Tab3.tsx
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
  useIonToast
} from '@ionic/react';
import { alertCircleOutline } from 'ionicons/icons';
import { db } from '../utility/firebase';
import { doc, onSnapshot, DocumentSnapshot } from 'firebase/firestore';
import './Tab3.css';

// Interface for the raw 3-hour forecast items from Firebase
interface ForecastItem {
  dt: number;
  dt_txt: string;
  main: {
    temp: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
    pressure: number;
  };
  weather: Array<{
    main: string;
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
    deg: number;
  };
  pop: number; // probability of precipitation (0-1)
}

// Interface for grouped daily forecast (what we display)
interface DailyForecast {
  date: string; // YYYY-MM-DD
  dayOfWeek: string; // "Monday", "Tuesday", etc.
  displayDate: string; // Formatted for display (e.g., "Mon, Mar 9")
  minTemp: number;
  maxTemp: number;
  weatherMain: string;
  weatherDescription: string;
  weatherIcon: string;
  humidity: number;
  windSpeed: number;
  pop: number; // max precipitation probability for the day
}

// Interface for the Firebase document structure
interface ForecastDocument {
  forecast: {
    city: string;
    country: string;
    list: ForecastItem[];
  };
  current?: any;
  metadata?: any;
}

const Tab3: React.FC = () => {
  const [dailyForecasts, setDailyForecasts] = useState<DailyForecast[]>([]);
  const [city, setCity] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [present] = useIonToast();

  useEffect(() => {
    const docRef = doc(db, "weather", "latest");
    
    const unsubscribe = onSnapshot(
      docRef, 
      (docSnap: DocumentSnapshot) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as ForecastDocument;
          
          if (data.forecast && data.forecast.list) {
            setCity(data.forecast.city);
            // Group the raw forecast items into daily summaries
            const grouped = groupForecastsByDay(data.forecast.list);
            setDailyForecasts(grouped);
          } else {
            // No forecast data available
            present({
              message: 'No forecast data available. Please search for a city first.',
              duration: 3000,
              position: 'bottom',
              color: 'warning',
              buttons: [{ text: 'Dismiss', role: 'cancel' }]
            });
          }
        } else {
          // No document exists
          present({
            message: 'No weather data found. Please search for a city in Tab 1.',
            duration: 3000,
            position: 'bottom',
            color: 'warning',
            buttons: [{ text: 'Dismiss', role: 'cancel' }]
          });
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error listening to forecast updates:", error);
        present({
          message: 'Failed to load forecast data. Please try again.',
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

  // Helper function to group 3-hour forecasts by day
  const groupForecastsByDay = (forecastList: ForecastItem[]): DailyForecast[] => {
    const days: { [key: string]: ForecastItem[] } = {};
    
    // Group items by date
    forecastList.forEach(item => {
      const date = item.dt_txt.split(' ')[0]; // Gets YYYY-MM-DD
      if (!days[date]) {
        days[date] = [];
      }
      days[date].push(item);
    });
    
    // Take first 5 days and format them for display
    return Object.keys(days).slice(0, 5).map(date => {
      const items = days[date];
      
      // Find the forecast around midday (12:00) for the main weather icon
      // If no midday forecast, use the first one
      const middayItem = items.find(item => item.dt_txt.includes('12:00')) || items[0];
      
      // Calculate min and max temperatures for the day
      const minTemp = Math.min(...items.map(item => item.main.temp_min));
      const maxTemp = Math.max(...items.map(item => item.main.temp_max));
      
      // Calculate average humidity
      const avgHumidity = Math.round(
        items.reduce((sum, item) => sum + item.main.humidity, 0) / items.length
      );
      
      // Get max wind speed
      const maxWindSpeed = Math.max(...items.map(item => item.wind.speed));
      
      // Get max precipitation probability
      const maxPop = Math.max(...items.map(item => item.pop || 0));
      
      // Create a date object for formatting
      const dateObj = new Date(date);
      
      return {
        date,
        dayOfWeek: dateObj.toLocaleDateString('en-US', { weekday: 'long' }),
        displayDate: dateObj.toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric' 
        }),
        minTemp: Math.round(minTemp),
        maxTemp: Math.round(maxTemp),
        weatherMain: middayItem.weather[0].main,
        weatherDescription: middayItem.weather[0].description,
        weatherIcon: middayItem.weather[0].icon,
        humidity: avgHumidity,
        windSpeed: Math.round(maxWindSpeed),
        pop: maxPop
      };
    });
  };

  // Helper function to get a CSS class based on weather condition
  const getWeatherClass = (weatherMain: string) => {
    const main = weatherMain.toLowerCase();
    if (main.includes('clear')) return 'weather-sunny';
    if (main.includes('cloud')) return 'weather-cloudy';
    if (main.includes('rain') || main.includes('drizzle')) return 'weather-rainy';
    if (main.includes('snow')) return 'weather-snowy';
    if (main.includes('thunder')) return 'weather-storm';
    return 'weather-default';
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tab2" />
          </IonButtons>
          <IonTitle>5-Day Forecast</IonTitle>
        </IonToolbar>
      </IonHeader>
      
      <IonContent fullscreen>
        {loading ? (
          // Loading skeletons
          <div className="ion-padding">
            <IonSkeletonText animated style={{ width: '60%', height: '30px', marginBottom: '20px' }} />
            {[1, 2, 3, 4, 5].map(i => (
              <IonCard key={i}>
                <IonCardContent>
                  <IonSkeletonText animated style={{ width: '100%', height: '100px' }} />
                </IonCardContent>
              </IonCard>
            ))}
          </div>
        ) : dailyForecasts.length > 0 ? (
          // Forecast display
          <div className="ion-padding">
            <h2 className="forecast-title">5-Day Forecast for {city}</h2>
            <IonGrid>
              {dailyForecasts.map((day, index) => (
                <IonRow key={index}>
                  <IonCol size="12">
                    <IonCard className={`forecast-card ${getWeatherClass(day.weatherMain)}`}>
                      <IonCardHeader>
                        <IonCardTitle className="forecast-date">
                          {day.displayDate}
                        </IonCardTitle>
                        <p className="forecast-day">{day.dayOfWeek}</p>
                      </IonCardHeader>
                      
                      <IonCardContent>
                        <IonGrid>
                          <IonRow className="forecast-row">
                            {/* Weather Icon */}
                            <IonCol size="3" sizeMd="2" className="forecast-icon-col">
                              <img 
                                src={`https://openweathermap.org/img/wn/${day.weatherIcon}@2x.png`}
                                alt={day.weatherDescription}
                                className="forecast-img"
                                title={day.weatherDescription}
                              />
                            </IonCol>
                            
                            {/* Temperature and Description */}
                            <IonCol size="4" sizeMd="5">
                              <div className="forecast-temp">
                                <span className="temp-max">{day.maxTemp}°F</span>
                                <span className="temp-min">{day.minTemp}°F</span>
                              </div>
                              <div className="forecast-desc">
                                {day.weatherDescription}
                              </div>
                            </IonCol>
                            
                            {/* Details */}
                            <IonCol size="5" sizeMd="5">
                              <div className="forecast-details">
                                <div className="detail-item">
                                  <span className="detail-label">💧 Humidity:</span>
                                  <span className="detail-value">{day.humidity}%</span>
                                </div>
                                <div className="detail-item">
                                  <span className="detail-label">💨 Wind:</span>
                                  <span className="detail-value">{day.windSpeed} mph</span>
                                </div>
                                <div className="detail-item">
                                  <span className="detail-label">☔ Precip:</span>
                                  <span className="detail-value">{Math.round(day.pop * 100)}%</span>
                                </div>
                              </div>
                            </IonCol>
                          </IonRow>
                        </IonGrid>
                      </IonCardContent>
                    </IonCard>
                  </IonCol>
                </IonRow>
              ))}
            </IonGrid>
          </div>
        ) : (
          // Empty state
          <div className="ion-padding ion-text-center empty-state">
            <IonIcon icon={alertCircleOutline} className="empty-icon" />
            <h3>No Forecast Data</h3>
            <p>Go to Tab 1 and search for a city to see the 5-day forecast here.</p>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Tab3;