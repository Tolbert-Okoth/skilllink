import React from 'react';
import JobListings from '../components/jobs/JobListings';

const BrowseJobsPage = () => {
  return (
    <>
      <h2 className="mb-4">Browse Open Jobs</h2>
      <JobListings />
    </>
  );
};

export default BrowseJobsPage;