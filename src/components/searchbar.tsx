import React, { useState } from 'react';
import { IonSearchbar } from '@ionic/react';

// 1. Define the Interface so TypeScript knows what 'props' are
interface SearchBarProps {
  onSearch: (city: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = (props) => {
  // 2. Create the missing 'query' state
  const [query, setQuery] = useState('');

  const handleKeyUp = (e: any) => {
    // 3. Trigger search only if 'Enter' is pressed and query isn't empty
    if (e.key === 'Enter' && query.trim() !== '') {
      props.onSearch(query);
    }
  };

  return (
    <IonSearchbar 
      value={query}
      placeholder="City, Country"
      // Update state as the user types
      onIonInput={(e) => setQuery(e.detail.value!)} 
      // Listen for the Enter key
      onKeyUp={handleKeyUp}
    />
  );
}

export default SearchBar;
