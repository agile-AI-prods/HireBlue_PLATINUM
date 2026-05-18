'use client'

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

const SocialNetworkBox = () => {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [socialData, setSocialData] = useState({
    socialFacebook: '',
    socialTwitter: '',
    socialLinkedIn: '',
    socialInstagram: '',
    socialYouTube: ''
  });

  useEffect(() => {
    if (session?.user?.id) {
      fetchEmployerData();
    }
  }, [session?.user?.id]);

  const fetchEmployerData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/employers', {
        credentials: 'include'
      });
      if (response.ok) {
        const result = await response.json();
        const employer = result.data;
        if (employer) {
          setSocialData({
            socialFacebook: employer.socialFacebook || '',
            socialTwitter: employer.socialTwitter || '',
            socialLinkedIn: employer.socialLinkedIn || '',
            socialInstagram: employer.socialInstagram || '',
            socialYouTube: employer.socialYouTube || ''
          });
        }
      }
    } catch (error) {
      console.error('Error fetching employer social data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setSocialData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const response = await fetch('/api/employers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(socialData)
      });

      if (response.ok) {
        alert('Social media links updated successfully!');
      } else {
        throw new Error('Failed to save social media links');
      }
    } catch (error) {
      console.error('Error saving social data:', error);
      alert('Failed to save social media links. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full" role="status">
          <span className="sr-only">Loading social data...</span>
        </div>
        <p className="mt-3 text-gray-600 dark:text-gray-300">Loading your social media links...</p>
      </div>
    );
  }

  return (
    <form className="default-form" onSubmit={handleSubmit}>
      <div className="row">
        {/* <!-- Facebook --> */}
        <div className="form-group col-lg-6 col-md-12">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <i className="la la-facebook text-blue-600 mr-2"></i>
            Facebook
          </label>
          <input
            type="url"
            value={socialData.socialFacebook}
            onChange={(e) => handleChange('socialFacebook', e.target.value)}
            placeholder="Enter your Facebook page URL"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors ${socialData.socialFacebook
              ? 'border-green-300 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
              : 'border-gray-300 dark:border-gray-600'
              }`}
          />
        </div>

        {/* <!-- Twitter --> */}
        <div className="form-group col-lg-6 col-md-12">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <i className="la la-twitter text-blue-400 mr-2"></i>
            Twitter
          </label>
          <input
            type="url"
            value={socialData.socialTwitter}
            onChange={(e) => handleChange('socialTwitter', e.target.value)}
            placeholder="Enter your Twitter profile URL"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors ${socialData.socialTwitter
              ? 'border-green-300 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
              : 'border-gray-300 dark:border-gray-600'
              }`}
          />
        </div>

        {/* <!-- LinkedIn --> */}
        <div className="form-group col-lg-6 col-md-12">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <i className="la la-linkedin text-blue-700 mr-2"></i>
            LinkedIn
          </label>
          <input
            type="url"
            value={socialData.socialLinkedIn}
            onChange={(e) => handleChange('socialLinkedIn', e.target.value)}
            placeholder="Enter your LinkedIn company page URL"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors ${socialData.socialLinkedIn
              ? 'border-green-300 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
              : 'border-gray-300 dark:border-gray-600'
              }`}
          />
        </div>

        {/* <!-- Instagram --> */}
        <div className="form-group col-lg-6 col-md-12">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <i className="la la-instagram text-pink-600 mr-2"></i>
            Instagram
          </label>
          <input
            type="url"
            value={socialData.socialInstagram}
            onChange={(e) => handleChange('socialInstagram', e.target.value)}
            placeholder="Enter your Instagram profile URL"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors ${socialData.socialInstagram
              ? 'border-green-300 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
              : 'border-gray-300 dark:border-gray-600'
              }`}
          />
        </div>

        {/* <!-- YouTube --> */}
        <div className="form-group col-lg-6 col-md-12">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <i className="la la-youtube text-red-600 mr-2"></i>
            YouTube
          </label>
          <input
            type="url"
            value={socialData.socialYouTube}
            onChange={(e) => handleChange('socialYouTube', e.target.value)}
            placeholder="Enter your YouTube channel URL"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors ${socialData.socialYouTube
              ? 'border-green-300 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
              : 'border-gray-300 dark:border-gray-600'
              }`}
          />
        </div>

        {/* <!-- Save Button --> */}
        <div className="form-group col-lg-12 col-md-12">
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-8 rounded-lg transition-colors duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={saving}
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  Saving...
                </>
              ) : (
                <>
                  <i className="la la-share-alt"></i>
                  Save Social Links
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default SocialNetworkBox;
