import React from 'react';
import { 
  IonContent, 
  IonHeader, 
  IonPage, 
  IonTitle, 
  IonToolbar, 
  useIonRouter, 
  useIonLoading 
} from '@ionic/react';
import axios from 'axios';
import { db } from '../utility/firebase'; // Ensure this path matches file structure
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import SearchBar from '../components/searchbar';
import './Tab1.css';
import { server } from 'ionicons/icons';

const Tab1: React.FC = () => {
  const router = useIonRouter();
  const [present, dismiss] = useIonLoading();

  // Helper function to remove undefined values from an object
  const removeUndefined = (obj: any): any => {
    // Handle null or non-objects
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }
    
    // Handle arrays
    if (Array.isArray(obj)) {
      return obj.map(item => removeUndefined(item)).filter(item => item !== undefined);
    }
    
    // Handle objects
    const cleaned: any = {};
    for (const key in obj) {
      const value = obj[key];
      
      // Skip undefined values
      if (value === undefined) {
        continue;
      }
      
      // Recursively clean nested objects
      if (typeof value === 'object' && value !== null) {
        const cleanedValue = removeUndefined(value);
        // Only add if the cleaned object isn't empty (optional)
        if (Object.keys(cleanedValue).length > 0) {
          cleaned[key] = cleanedValue;
        }
      } else {
        cleaned[key] = value;
      }
    }
    return cleaned;
  };

  const handleSearch = async (query: string) => {
    if (!query) return;
    await present({ message: 'Fetching weather...' });

    try {
      const API_KEY = import.meta.env.VITE_WEATHER_KEY;

      // Fetch current weather
      const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${API_KEY}&units=imperial`;
      console.log("THE CURRENT WEATHER URL IS:", weatherUrl);
      const weatherResponse = await axios.get(weatherUrl);
      const weatherData = weatherResponse.data;

      const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${query}&appid=${API_KEY}&units=imperial`;
      console.log("THE FORECAST URL IS:", forecastUrl);
      const forecastResponse = await axios.get(forecastUrl);
      const forecastData = forecastResponse.data;

            // Build the data object
      const dataToSave = {
        current: {
          city: weatherData.name,
          temp: Math.round(weatherData.main.temp),
          feelsLike: Math.round(weatherData.main.feels_like),
          humidity: weatherData.main.humidity,
          pressure: weatherData.main.pressure,
          description: weatherData.weather[0].description,
          icon: weatherData.weather[0].icon,
          windSpeed: weatherData.wind.speed,
          windDeg: weatherData.wind.deg,
          windGust: weatherData.wind.gust,
          clouds: weatherData.clouds?.all,
          visibility: weatherData.visibility,
          country: weatherData.sys.country,
          sunrise: weatherData.sys.sunrise,
          sunset: weatherData.sys.sunset,
          timezone: weatherData.timezone,
        },
        forecast: {
          city: forecastData.city.name,
          country: forecastData.city.country,
          list: forecastData.list,
        },
        metadata: {
          lastUpdated: serverTimestamp(),
          searchQuery: query
        }
      };

      // Remove all undefined values
      const cleanedData = removeUndefined(dataToSave);
      
      console.log("Cleaned data being saved:", JSON.stringify(cleanedData, null, 2));
      
      // Save to Firebase
      await setDoc(doc(db, "weather", "latest"), cleanedData);

      router.push('/tab2', 'forward');
    } catch (error) {
      console.error("Error fetching weather:", error);
      alert("Failed to fetch weather data. Please try again.");
    } finally {
      dismiss();
    }
  };
  
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Weather Search</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Search</IonTitle>
          </IonToolbar>
        </IonHeader>

        <div className="ion-padding">
          <h2>Find Your City</h2>
          <p>Enter a city name (e.g., "New York, US") to see the current weather.</p>
          
          {/* Ensure SearchBar component accepts an 'onSearch' prop */}
          <SearchBar onSearch={handleSearch} />
        </div>
        
      </IonContent>
    </IonPage>
  );
};

export default Tab1;
