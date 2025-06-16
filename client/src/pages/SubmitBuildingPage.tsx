
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from 'react-router-dom';

export const SubmitBuildingPage: React.FC = () => {
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [comments, setComments] = useState('');
  const [coordinates, setCoordinates] = useState({ lat: 38.7223, lng: -9.1393 });
  const [photos, setPhotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/buildings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address,
          coordinates,
          photos,
          comments,
        }),
      });

      if (response.ok) {
        alert('Building submitted successfully! It will be reviewed by an admin.');
        navigate('/');
      } else {
        alert('Failed to submit building. Please try again.');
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
            SUBMIT BUILDING
          </h1>
          <div className="w-10" />
        </header>

        {/* Form */}
        <div className="flex-1 px-4 pb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter building address"
                required
              />
            </div>

            <div>
              <Label htmlFor="comments">Comments</Label>
              <Textarea
                id="comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Describe the building condition, history, or other relevant details"
                rows={4}
              />
            </div>

            <Button
              type="submit"
              disabled={isSubmitting || !address}
              className="w-full bg-[#ffbc12] hover:bg-[#e6a610] text-black"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Building'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
