"use client";
import { useState } from "react";
import PublicProfileView from "../PublicProfileView";
import ProfileEditModal from "../ProfileEditModal";
import ReadOnlyEducation from "../ReadOnlyEducation";
import ReadOnlyExperience from "../ReadOnlyExperience";
import ReadOnlySkills from "../ReadOnlySkills";
import ReadOnlyCertifications from "../ReadOnlyCertifications";
import ReadOnlyDocuments from "../ReadOnlyDocuments";

const MyProfilePage = () => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleEditClick = () => {
    setIsEditModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsEditModalOpen(false);
  };

  const handleSaveSuccess = () => {
    // Refresh all components
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="widget-content">
      {/* Public Profile View */}
      <div key={refreshKey}>
        <PublicProfileView onEditClick={handleEditClick} />
      </div>

      {/* Read-Only Additional Sections */}
      <div key={`sections-${refreshKey}`}>
        {/* Documents Section */}
        <ReadOnlyDocuments onEditClick={handleEditClick} />

        {/* Education Section */}
        <ReadOnlyEducation onEditClick={handleEditClick} />

        {/* Experience Section */}
        <div id="experience">
          <ReadOnlyExperience onEditClick={handleEditClick} />
        </div>

        {/* Skills Section */}
        <div id="skills">
          <ReadOnlySkills onEditClick={handleEditClick} />
        </div>

        {/* Certifications Section */}
        <div id="certifications">
          <ReadOnlyCertifications onEditClick={handleEditClick} />
        </div>
      </div>

      {/* Edit Profile Modal */}
      <ProfileEditModal
        isOpen={isEditModalOpen}
        onClose={handleCloseModal}
        onSaveSuccess={handleSaveSuccess}
      />
    </div>
  );
};

export default MyProfilePage;