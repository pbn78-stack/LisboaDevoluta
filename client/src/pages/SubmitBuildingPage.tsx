import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, MapPin } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { GoogleMap } from '@/components/GoogleMap';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

export const SubmitBuildingPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [address, setAddress] = useState('');
  const [comments, setComments] = useState('');
  const [coordinates, setCoordinates] = useState({ lat: 38.7223, lng: -9.1393 });
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          setCoordinates(location);
        },
        (error) => {
          console.error('Error getting location:', error);
          const defaultLocation = { lat: 38.7223, lng: -9.1393 };
          setUserLocation(defaultLocation);
          setCoordinates(defaultLocation);
        }
      );
    } else {
      const defaultLocation = { lat: 38.7223, lng: -9.1393 };
      setUserLocation(defaultLocation);
      setCoordinates(defaultLocation);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted. Address:', address);
    console.log('Selected location:', selectedLocation);
    console.log('Comments:', comments);
    if (!address) {
      console.log('No address provided, returning early');
      return;
    }

    setIsSubmitting(true);

    try {
      const buildingData = {
        address,
        coordinates: selectedLocation || coordinates, // Use selected location or current location
        photos: [],
        comments: comments || undefined,
      };

      console.log('Submitting building data:', buildingData);
      console.log('JSON body:', JSON.stringify(buildingData));

      const response = await fetch('/api/buildings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(buildingData),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      const responseData = await response.text();
      console.log('Response data:', responseData);

      if (response.ok) {
        setAddress('');
        setComments('');
        navigate('/?submission=success');
      } else {
        console.error('Failed to submit building:', responseData);
        alert(t('submit.error'));
      }
    } catch (error) {
      console.error('Error submitting building:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-amber-50 min-h-screen">
      <div className="bg-amber-50 w-full max-w-[390px] mx-auto min-h-screen flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-4 pt-9 bg-amber-50 z-10">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/")}
            className="p-2"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="font-['Work_Sans',Helvetica] font-bold text-xl text-black">
            {t('submit.title')}
          </h1>
          <LanguageSwitcher />
        </header>

        {/* Form */}
        <div className="flex-1 px-4 pb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="address">{t('submit.address')}</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t('submit.address.placeholder')}
                required
              />
            </div>

            <div>
              <Label>{t('submit.location')}</Label>
              <div className="relative h-64 rounded-lg border overflow-hidden">
                <GoogleMap
                  center={userLocation || { lat: 38.7223, lng: -9.1393 }}
                  zoom={15}
                  markers={[]}
                  onClick={(location) => {
                    setSelectedLocation(location);
                    setCoordinates(location);
                  }}
                  selectedLocation={selectedLocation ?? undefined}
                  userLocation={userLocation ?? undefined}
                />
                <div className="absolute top-2 left-2 bg-white rounded-lg shadow-lg p-2 max-w-xs z-10">
                  <div className="flex items-center gap-2 text-xs">
                    <MapPin className="h-3 w-3 text-blue-600" />
                    <span className="font-['Work_Sans',Helvetica] text-gray-700">
                      {selectedLocation ? t('submit.location.selected') : t('submit.location.help')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="comments">{t('submit.comments')}</Label>
              <Textarea
                id="comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder={t('submit.comments.placeholder')}
                rows={4}
              />
            </div>

            <Button
              type="submit"
              disabled={isSubmitting || !address}
              className="w-full bg-[#ffbc12] hover:bg-[#e6a610] text-black"
            >
              {isSubmitting ? t('submit.submitting') : t('submit.button')}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};