
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Camera, X } from "lucide-react";

export const ContributeRuinPage: React.FC = () => {
  const navigate = useNavigate();
  const [address, setAddress] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [comments, setComments] = useState("");

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newPhotos = Array.from(event.target.files);
      setPhotos(prev => [...prev, ...newPhotos]);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    // Handle form submission
    console.log("Form submitted:", { address, photos, comments });
    // Navigate back or show success message
    navigate("/");
  };

  return (
    <div className="bg-amber-50 min-h-screen">
      <div className="bg-amber-50 w-full max-w-[390px] mx-auto relative">
        {/* Header */}
        <header className="flex items-center justify-between p-4 pt-9">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/")}
            className="p-2"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="font-['Work_Sans',Helvetica] font-bold text-xl text-black">
            Contribute Ruin
          </h1>
          <div className="w-10" /> {/* Spacer for centering */}
        </header>

        {/* Form Content */}
        <div className="px-4 space-y-6">
          {/* Address Field */}
          <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <CardContent className="p-6">
              <label className="block text-sm font-['Work_Sans',Helvetica] font-semibold text-black mb-3">
                Address *
              </label>
              <Input
                type="text"
                placeholder="Enter the address of the ruin"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full border-gray-300 rounded-lg font-['Work_Sans',Helvetica]"
              />
            </CardContent>
          </Card>

          {/* Photos Field */}
          <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <CardContent className="p-6">
              <label className="block text-sm font-['Work_Sans',Helvetica] font-semibold text-black mb-3">
                Photos
              </label>
              
              {/* Photo Upload Area */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center mb-4">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  id="photo-upload"
                />
                <label
                  htmlFor="photo-upload"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <Camera className="h-8 w-8 text-gray-400" />
                  <span className="text-sm font-['Work_Sans',Helvetica] text-gray-600">
                    Tap to add photos
                  </span>
                  <span className="text-xs font-['Work_Sans',Helvetica] text-gray-400">
                    Multiple photos can be selected
                  </span>
                </label>
              </div>

              {/* Photo Preview */}
              {photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {photos.map((photo, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(photo)}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-20 object-cover rounded-lg"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removePhoto(index)}
                        className="absolute -top-2 -right-2 h-6 w-6 p-0 bg-red-500 hover:bg-red-600 text-white rounded-full"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Comments Field */}
          <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <CardContent className="p-6">
              <label className="block text-sm font-['Work_Sans',Helvetica] font-semibold text-black mb-3">
                Comments
              </label>
              <Textarea
                placeholder="Add any additional information about the ruin..."
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                className="w-full min-h-[120px] border-gray-300 rounded-lg font-['Work_Sans',Helvetica] resize-none"
              />
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="pb-8">
            <Button
              onClick={handleSubmit}
              disabled={!address.trim()}
              className="w-full bg-[#ffbc12] hover:bg-[#e6a610] text-black px-8 py-4 rounded-lg border-2 border-solid border-[#18191f] shadow-[0px_16px_16px_6px_#0c0c0d1a] font-['Work_Sans',Helvetica] font-bold text-lg"
            >
              SUBMIT RUIN
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
