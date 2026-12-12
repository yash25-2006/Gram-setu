import React, { createContext, useContext, useState, useEffect } from 'react';
import { Village } from '../types/index.ts';
import { getVillagesApi } from '../api/services.ts';

interface LocationContextType {
  selectedVillage: Village | null;
  setSelectedVillage: (village: Village) => void;
  villages: Village[];
  isLoadingVillages: boolean;
  isVillageModalOpen: boolean;
  openVillageModal: () => void;
  closeVillageModal: () => void;
  refreshVillages: () => Promise<void>;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [villages, setVillages] = useState<Village[]>([]);
  const [isLoadingVillages, setIsLoadingVillages] = useState<boolean>(true);
  const [selectedVillage, setSelectedVillageState] = useState<Village | null>(() => {
    const saved = localStorage.getItem('gramsetu_village');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [isVillageModalOpen, setIsVillageModalOpen] = useState<boolean>(false);

  const fetchVillages = async () => {
    setIsLoadingVillages(true);
    try {
      const res = await getVillagesApi();
      if (res.success && res.data?.villages) {
        setVillages(res.data.villages);
        // If no village selected yet, default to first available village (e.g. Bhugaon)
        if (!selectedVillage && res.data.villages.length > 0) {
          setSelectedVillageState(res.data.villages[0]);
          localStorage.setItem('gramsetu_village', JSON.stringify(res.data.villages[0]));
        }
      }
    } catch (err) {
      console.error('Failed to load villages:', err);
    } finally {
      setIsLoadingVillages(false);
    }
  };

  useEffect(() => {
    fetchVillages();
  }, []);

  const setSelectedVillage = (village: Village) => {
    setSelectedVillageState(village);
    localStorage.setItem('gramsetu_village', JSON.stringify(village));
    setIsVillageModalOpen(false);
  };

  const openVillageModal = () => setIsVillageModalOpen(true);
  const closeVillageModal = () => setIsVillageModalOpen(false);

  return (
    <LocationContext.Provider
      value={{
        selectedVillage,
        setSelectedVillage,
        villages,
        isLoadingVillages,
        isVillageModalOpen,
        openVillageModal,
        closeVillageModal,
        refreshVillages: fetchVillages,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = (): LocationContextType => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
