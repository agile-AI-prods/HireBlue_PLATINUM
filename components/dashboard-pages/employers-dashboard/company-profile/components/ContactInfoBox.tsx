'use client';

import { useState, useEffect } from 'react';
import Map from "../../../Map";

interface ContactData {
    country: string;
    city: string;
    completeAddress: string;
    latitude: string;
    longitude: string;
    phone: string;
    email: string;
    website: string;
}

const ContactInfoBox = () => {
    const [contactData, setContactData] = useState<ContactData>({
        country: 'United States',
        city: '',
        completeAddress: '',
        latitude: '',
        longitude: '',
        phone: '',
        email: '',
        website: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showMapModal, setShowMapModal] = useState(false);

    // Open Google Maps in a new window for location selection
    const openMapForLocation = () => {
        const searchQuery = contactData.completeAddress || contactData.city || 'Houston, TX';
        const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`;
        window.open(mapUrl, '_blank', 'width=800,height=600');
    };

    // Open embedded map modal
    const openMapModal = () => {
        setShowMapModal(true);
    };

    // Get coordinates from Google Maps URL (when user copies from map)
    const handleMapCoordinates = (lat: string, lng: string) => {
        setContactData(prev => ({
            ...prev,
            latitude: lat,
            longitude: lng
        }));
    };

    // Fetch employer data on component mount
    useEffect(() => {
        const fetchEmployerData = async () => {
            try {
                const response = await fetch('/api/employers', {
                    credentials: 'include',
                });

                if (response.ok) {
                    const result = await response.json();
                    const employer = result.data;

                    if (employer) {
                        setContactData({
                            country: employer.country || 'United States',
                            city: employer.city || '',
                            completeAddress: employer.completeAddress || '',
                            latitude: employer.latitude || '',
                            longitude: employer.longitude || '',
                            phone: employer.phone || '',
                            email: employer.email || '',
                            website: employer.website || ''
                        });
                    }
                }
            } catch (error) {
                console.error('Error fetching employer data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchEmployerData();
    }, []);

    const handleChange = (field: keyof ContactData, value: string) => {
        setContactData(prev => ({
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
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(contactData),
            });

            if (response.ok) {
                alert('Contact information saved successfully!');
            } else {
                const errorData = await response.json();
                alert(`Failed to save: ${errorData.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error saving contact data:', error);
            alert('Failed to save contact information');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-8">
                <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-purple-600 rounded-full" role="status">
                    <span className="sr-only">Loading...</span>
                </div>
                <p className="mt-3 text-gray-600 dark:text-gray-300">Loading contact information...</p>
            </div>
        );
    }

    return (
        <>
            <form className="default-form" onSubmit={handleSubmit}>
                <div className="row">
                    {/* <!-- Country --> */}
                    <div className="form-group col-lg-6 col-md-12">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <i className="la la-globe text-purple-600 mr-2"></i>
                            Country
                        </label>
                        <select
                            value={contactData.country}
                            onChange={(e) => handleChange('country', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                            required
                        >
                            <option value="">Select Country</option>
                            <option value="United States">United States 🇺🇸</option>
                            <option value="Canada">Canada 🇨🇦</option>
                            <option value="Mexico">Mexico 🇲🇽</option>
                            <option value="United Kingdom">United Kingdom 🇬🇧</option>
                            <option value="Germany">Germany 🇩🇪</option>
                            <option value="France">France 🇫🇷</option>
                            <option value="Italy">Italy 🇮🇹</option>
                            <option value="Spain">Spain 🇪🇸</option>
                            <option value="Netherlands">Netherlands 🇳🇱</option>
                            <option value="Belgium">Belgium 🇧🇪</option>
                            <option value="Switzerland">Switzerland 🇨🇭</option>
                            <option value="Austria">Austria 🇦🇹</option>
                            <option value="Sweden">Sweden 🇸🇪</option>
                            <option value="Norway">Norway 🇳🇴</option>
                            <option value="Denmark">Denmark 🇩🇰</option>
                            <option value="Finland">Finland 🇫🇮</option>
                            <option value="Japan">Japan 🇯🇵</option>
                            <option value="South Korea">South Korea 🇰🇷</option>
                            <option value="China">China 🇨🇳</option>
                            <option value="India">India 🇮🇳</option>
                            <option value="Australia">Australia 🇦🇺</option>
                            <option value="New Zealand">New Zealand 🇳🇿</option>
                            <option value="Brazil">Brazil 🇧🇷</option>
                            <option value="Argentina">Argentina 🇦🇷</option>
                            <option value="Chile">Chile 🇨🇱</option>
                            <option value="Colombia">Colombia 🇨🇴</option>
                            <option value="Peru">Peru 🇵🇪</option>
                            <option value="Venezuela">Venezuela 🇻🇪</option>
                            <option value="Ecuador">Ecuador 🇪🇨</option>
                            <option value="Uruguay">Uruguay 🇺🇾</option>
                            <option value="Paraguay">Paraguay 🇵🇾</option>
                            <option value="Bolivia">Bolivia 🇧🇴</option>
                            <option value="Guyana">Guyana 🇬🇾</option>
                            <option value="Suriname">Suriname 🇸🇷</option>
                            <option value="South Africa">South Africa 🇿🇦</option>
                            <option value="Nigeria">Nigeria 🇳🇬</option>
                            <option value="Kenya">Kenya 🇰🇪</option>
                            <option value="Egypt">Egypt 🇪🇬</option>
                            <option value="Morocco">Morocco 🇲🇦</option>
                            <option value="Tunisia">Tunisia 🇹🇳</option>
                            <option value="Algeria">Algeria 🇩🇿</option>
                            <option value="Ghana">Ghana 🇬🇭</option>
                            <option value="Ethiopia">Ethiopia 🇪🇹</option>
                            <option value="Tanzania">Tanzania 🇹🇿</option>
                            <option value="Uganda">Uganda 🇺🇬</option>
                            <option value="Rwanda">Rwanda 🇷🇼</option>
                            <option value="Senegal">Senegal 🇸🇳</option>
                            <option value="Mali">Mali 🇲🇱</option>
                            <option value="Burkina Faso">Burkina Faso 🇧🇫</option>
                            <option value="Niger">Niger 🇳🇪</option>
                            <option value="Chad">Chad 🇹🇩</option>
                            <option value="Cameroon">Cameroon 🇨🇲</option>
                            <option value="Central African Republic">Central African Republic 🇨🇫</option>
                            <option value="Democratic Republic of the Congo">Democratic Republic of the Congo 🇨🇩</option>
                            <option value="Republic of the Congo">Republic of the Congo 🇨🇬</option>
                            <option value="Gabon">Gabon 🇬🇦</option>
                            <option value="Equatorial Guinea">Equatorial Guinea 🇬🇶</option>
                            <option value="Sao Tome and Principe">Sao Tome and Principe 🇸🇹</option>
                            <option value="Angola">Angola 🇦🇴</option>
                            <option value="Zambia">Zambia 🇿🇲</option>
                            <option value="Zimbabwe">Zimbabwe 🇿🇼</option>
                            <option value="Botswana">Botswana 🇧🇼</option>
                            <option value="Namibia">Namibia 🇳🇦</option>
                            <option value="Lesotho">Lesotho 🇱🇸</option>
                            <option value="Swaziland">Swaziland 🇸🇿</option>
                            <option value="Madagascar">Madagascar 🇲🇬</option>
                            <option value="Mauritius">Mauritius 🇲🇺</option>
                            <option value="Seychelles">Seychelles 🇸🇨</option>
                            <option value="Comoros">Comoros 🇰🇲</option>
                            <option value="Djibouti">Djibouti 🇩🇯</option>
                            <option value="Somalia">Somalia 🇸🇴</option>
                            <option value="Eritrea">Eritrea 🇪🇷</option>
                            <option value="Sudan">Sudan 🇸🇩</option>
                            <option value="South Sudan">South Sudan 🇸🇸</option>
                            <option value="Libya">Libya 🇱🇾</option>
                            <option value="Tunisia">Tunisia 🇹🇳</option>
                            <option value="Algeria">Algeria 🇩🇿</option>
                            <option value="Morocco">Morocco 🇲🇦</option>
                            <option value="Western Sahara">Western Sahara 🇪🇭</option>
                            <option value="Mauritania">Mauritania 🇲🇷</option>
                            <option value="Mali">Mali 🇲🇱</option>
                            <option value="Burkina Faso">Burkina Faso 🇧🇫</option>
                            <option value="Niger">Niger 🇳🇪</option>
                            <option value="Chad">Chad 🇹🇩</option>
                            <option value="Sudan">Sudan 🇸🇩</option>
                            <option value="South Sudan">South Sudan 🇸🇸</option>
                            <option value="Ethiopia">Ethiopia 🇪🇹</option>
                            <option value="Eritrea">Eritrea 🇪🇷</option>
                            <option value="Djibouti">Djibouti 🇩🇯</option>
                            <option value="Somalia">Somalia 🇸🇴</option>
                            <option value="Kenya">Kenya 🇰🇪</option>
                            <option value="Uganda">Uganda 🇺🇬</option>
                            <option value="Tanzania">Tanzania 🇹🇿</option>
                            <option value="Rwanda">Rwanda 🇷🇼</option>
                            <option value="Burundi">Burundi 🇧🇮</option>
                            <option value="Democratic Republic of the Congo">Democratic Republic of the Congo 🇨🇩</option>
                            <option value="Central African Republic">Central African Republic 🇨🇫</option>
                            <option value="Cameroon">Cameroon 🇨🇲</option>
                            <option value="Equatorial Guinea">Equatorial Guinea 🇬🇶</option>
                            <option value="Gabon">Gabon 🇬🇦</option>
                            <option value="Republic of the Congo">Republic of the Congo 🇨🇬</option>
                            <option value="Angola">Angola 🇦🇴</option>
                            <option value="Zambia">Zambia 🇿🇲</option>
                            <option value="Zimbabwe">Zimbabwe 🇿🇼</option>
                            <option value="Botswana">Botswana 🇧🇼</option>
                            <option value="Namibia">Namibia 🇳🇦</option>
                            <option value="South Africa">South Africa 🇿🇦</option>
                            <option value="Lesotho">Lesotho 🇱🇸</option>
                            <option value="Swaziland">Swaziland 🇸🇿</option>
                            <option value="Madagascar">Madagascar 🇲🇬</option>
                            <option value="Mauritius">Mauritius 🇲🇺</option>
                            <option value="Seychelles">Seychelles 🇸🇨</option>
                            <option value="Comoros">Comoros 🇰🇲</option>
                            <option value="Mayotte">Mayotte 🇾🇹</option>
                            <option value="Reunion">Reunion 🇷🇪</option>
                            <option value="Saint Helena">Saint Helena 🇸🇭</option>
                            <option value="Ascension Island">Ascension Island 🇦🇨</option>
                            <option value="Tristan da Cunha">Tristan da Cunha 🇹🇦</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    {/* <!-- City --> */}
                    <div className="form-group col-lg-6 col-md-12">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <i className="la la-map-marker text-purple-600 mr-2"></i>
                            City
                        </label>
                        <input
                            type="text"
                            value={contactData.city}
                            onChange={(e) => handleChange('city', e.target.value)}
                            placeholder="e.g., Houston, Dallas, Austin"
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                            required
                        />
                    </div>

                    {/* <!-- Complete Address with Google Maps Integration --> */}
                    <div className="form-group col-lg-12 col-md-12">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <i className="la la-home text-purple-600 mr-2"></i>
                            Complete Address
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={contactData.completeAddress}
                                onChange={(e) => handleChange('completeAddress', e.target.value)}
                                placeholder="Enter your complete business address (e.g., 123 Main Street, Houston, TX 77001)"
                                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                                required
                            />
                            <button
                                type="button"
                                onClick={openMapForLocation}
                                className="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
                            >
                                <i className="la la-map-marker"></i>
                                Find on Map
                            </button>
                        </div>
                        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                            💡 Click "Find on Map" to search for your address on Google Maps, then copy the coordinates back here
                        </div>
                    </div>

                    {/* <!-- Phone --> */}
                    <div className="form-group col-lg-6 col-md-12">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <i className="la la-phone text-purple-600 mr-2"></i>
                            Phone Number
                        </label>
                        <input
                            type="tel"
                            value={contactData.phone}
                            onChange={(e) => handleChange('phone', e.target.value)}
                            placeholder="(713) 555-0123"
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                        />
                    </div>

                    {/* <!-- Email --> */}
                    <div className="form-group col-lg-6 col-md-12">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <i className="la la-envelope text-purple-600 mr-2"></i>
                            Business Email
                        </label>
                        <input
                            type="email"
                            value={contactData.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            placeholder="Enter your business email"
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                        />
                    </div>

                    {/* <!-- Website --> */}
                    <div className="form-group col-lg-12 col-md-12">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <i className="la la-globe text-purple-600 mr-2"></i>
                            Website
                        </label>
                        <input
                            type="url"
                            value={contactData.website}
                            onChange={(e) => handleChange('website', e.target.value)}
                            placeholder="https://www.yourcompany.com"
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                        />
                    </div>

                    {/* <!-- Coordinates Section --> */}
                    <div className="form-group col-lg-12 col-md-12">
                        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
                                <i className="la la-map text-purple-600 mr-2"></i>
                                GPS Coordinates (Optional)
                                <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                                    - Get these from Google Maps
                                </span>
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                        Latitude
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        value={contactData.latitude}
                                        onChange={(e) => handleChange('latitude', e.target.value)}
                                        placeholder="e.g., 29.7604"
                                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                        Longitude
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        value={contactData.longitude}
                                        onChange={(e) => handleChange('longitude', e.target.value)}
                                        placeholder="e.g., -95.3698"
                                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                                    />
                                </div>
                            </div>
                            <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                                <strong>How to get coordinates:</strong>
                                <ol className="list-decimal list-inside mt-1 space-y-1">
                                    <li>Click "Find on Map" above to open Google Maps</li>
                                    <li>Search for your address and right-click on the exact location</li>
                                    <li>Select "What's here?" to see coordinates</li>
                                    <li>Copy the numbers and paste them here</li>
                                </ol>
                            </div>
                        </div>
                    </div>

                    {/* <!-- Map Section --> */}
                    <div className="form-group col-lg-12 col-md-12">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                                <i className="la la-map text-purple-600 mr-2"></i>
                                Location Map
                            </h4>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={openMapForLocation}
                                    className="px-3 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                                >
                                    Open in Google Maps
                                </button>
                                <button
                                    type="button"
                                    onClick={openMapModal}
                                    className="px-3 py-1 text-xs bg-green-600 hover:bg-green-700 text-white rounded transition-colors"
                                >
                                    View Embedded Map
                                </button>
                            </div>
                        </div>
                        <div className="map-outer">
                            <div style={{ height: "420px", width: "100%" }}>
                                <Map />
                            </div>
                        </div>
                    </div>

                    {/* <!-- Save Button --> */}
                    <div className="form-group col-lg-12 col-md-12">
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={saving}
                                className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
                            >
                                {saving ? (
                                    <>
                                        <div className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full" role="status">
                                            <span className="sr-only">Saving...</span>
                                        </div>
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <i className="la la-save"></i>
                                        Save Contact Information
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </form>

            {/* Embedded Google Maps Modal */}
            {showMapModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-4xl h-3/4 flex flex-col">
                        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                                Google Maps - Find Your Location
                            </h3>
                            <button
                                onClick={() => setShowMapModal(false)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                <i className="la la-times text-xl"></i>
                            </button>
                        </div>
                        <div className="flex-1 p-4">
                            <iframe
                                src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dgsWU7b7qJ8&q=${encodeURIComponent(contactData.completeAddress || contactData.city || 'Houston, TX')}`}
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="Google Maps"
                            />
                        </div>
                        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                <strong>Instructions:</strong> Use this map to find your exact location, then right-click and select "What's here?" to get coordinates.
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default ContactInfoBox;
