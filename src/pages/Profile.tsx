import React, { useState, useEffect } from "react";
import { useStore } from "../store/useStore";
import { supabase } from "../lib/supabase";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { User, Upload, Loader2, CheckCircle2, AlertCircle, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function Profile() {
  const user = useStore((state) => state.user);
  const login = useStore((state) => state.login); // To update local state
  
  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.user_metadata?.full_name || "");
      setAvatarUrl(user.user_metadata?.avatar_url || "");
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const { data, error } = await supabase.auth.updateUser({
        data: { full_name: fullName }
      });
      
      if (error) throw error;
      
      if (data.user) {
        login(data.user); // Update global store
      }
      
      setShowSuccessModal(true);
    } catch (error: any) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      setMessage({ type: "", text: "" });

      if (!event.target.files || event.target.files.length === 0) {
        throw new Error("You must select an image to upload.");
      }

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${user?.id}-${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      // Upload image to 'avatars' bucket
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) {
        if (uploadError.message.includes("Bucket not found")) {
          throw new Error("Storage bucket 'avatars' not found. Please create it in your Supabase dashboard.");
        }
        throw uploadError;
      }

      // Get public URL
      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      
      setAvatarUrl(data.publicUrl);
      
      // Update user metadata immediately
      const { data: userData, error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: data.publicUrl }
      });

      if (updateError) throw updateError;
      
      if (userData.user) {
        login(userData.user); // Update global store
      }

      setShowSuccessModal(true);
    } catch (error: any) {
      setMessage({ type: "error", text: error.message || "Error uploading image" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full space-y-8">
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-stone-100 text-center relative"
            >
              <button 
                onClick={() => setShowSuccessModal(false)}
                className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-600 rounded-full hover:bg-stone-50 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
              
              <div className="mx-auto h-20 w-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              
              <h3 className="text-2xl font-bold text-stone-900 mb-2">Success!</h3>
              <p className="text-stone-600 mb-8">Your profile information has been successfully updated.</p>
              
              <Button 
                onClick={() => setShowSuccessModal(false)}
                className="w-full bg-stone-900 hover:bg-stone-800 text-white py-6 rounded-2xl text-lg font-medium"
              >
                Got it
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">Profile Settings</h1>
        <p className="text-stone-500 mt-1">Manage your account details and profile picture.</p>
      </div>

      {message.text && message.type === 'error' && (
        <div className="p-4 rounded-xl flex items-start gap-3 text-sm bg-red-50 text-red-700 border border-red-200">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <p>{message.text}</p>
        </div>
      )}

      <div className="bg-white border border-stone-200 rounded-3xl overflow-hidden shadow-sm">
        <div className="p-6 sm:p-10 lg:p-12 space-y-10">
          
          {/* Avatar Upload Section */}
          <div className="flex flex-col md:flex-row items-center gap-8 pb-10 border-b border-stone-100">
            <div className="relative h-32 w-32 rounded-full bg-stone-100 flex items-center justify-center overflow-hidden border-4 border-white shadow-md shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <User className="h-14 w-14 text-stone-400" />
              )}
              {uploading && (
                <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                  <Loader2 className="h-8 w-8 text-rose-500 animate-spin" />
                </div>
              )}
            </div>
            <div className="text-center md:text-left space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-stone-900">Profile Picture</h3>
                <p className="text-sm text-stone-500">JPG, GIF or PNG. Max size of 2MB.</p>
              </div>
              <div className="relative inline-block">
                <input
                  type="file"
                  id="avatar-upload"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  disabled={uploading}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                />
                <Button variant="outline" className="pointer-events-none border-stone-200 hover:bg-stone-50" disabled={uploading}>
                  <Upload className="h-4 w-4 mr-2" />
                  {uploading ? "Uploading..." : "Upload New Picture"}
                </Button>
              </div>
            </div>
          </div>

          {/* Profile Details Form */}
          <form onSubmit={handleUpdateProfile} className="space-y-8 max-w-3xl">
            <div className="grid gap-8 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-stone-700">
                  Email Address
                </label>
                <Input
                  id="email"
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="bg-stone-50 text-stone-500 border-stone-200 h-12"
                />
                <p className="text-xs text-stone-400">Your email address cannot be changed here.</p>
              </div>

              <div className="space-y-2">
                <label htmlFor="fullName" className="block text-sm font-medium text-stone-700">
                  Full Name
                </label>
                <Input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Sarah Founder"
                  className="border-stone-200 h-12 focus:ring-rose-500 focus:border-rose-500"
                />
              </div>
            </div>

            <div className="pt-6 flex justify-start">
              <Button type="submit" className="bg-rose-500 hover:bg-rose-600 text-white px-8 h-12 rounded-xl text-base font-medium shadow-sm transition-all hover:shadow-md" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
