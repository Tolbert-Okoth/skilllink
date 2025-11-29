import React from 'react';
import ViewProfile from '../components/profile/ViewProfile';
import EditProfile from '../components/profile/EditProfile';

const ProfilePage = ({ editMode = false }) => {
  return (
    <>
      {editMode ? <EditProfile /> : <ViewProfile />}
    </>
  );
};

export default ProfilePage;