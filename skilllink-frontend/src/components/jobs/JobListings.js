import React, { useState, useEffect } from 'react';
import jobService from '../../services/jobService.js';
import JobCard from './JobCard.js';
import LoadingSpinner from '../common/LoadingSpinner.js';
import AlertMessage from '../common/AlertMessage.js';
import { Row, Col, Form, Button, Card, Pagination, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faFilter, faUndo } from '@fortawesome/free-solid-svg-icons';

const JobListings = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Pagination State
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);

  // Filter State
  const [filters, setFilters] = useState({
    q: '',
    category: '',
    location: '',
    minBudget: '',
    maxBudget: '',
    sortBy: 'newest'
  });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      // Pass all filters + current page
      const params = { ...filters, page };
      const { data } = await jobService.getAllJobs(params);
      
      setJobs(data.jobs);
      setTotalPages(data.totalPages);
      setTotalJobs(data.totalJobs);
    } catch (err) {
      setError('Failed to fetch jobs.');
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when page changes
  useEffect(() => {
    fetchJobs();
  }, [page]); 

  // Handle Input Changes
  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  // Handle Form Submit (Search Button)
  const handleSubmit = (e) => {
    e.preventDefault();
    setPage(1); // Reset to page 1 on new search
    fetchJobs();
  };

  // Handle Clear Filters
  const handleClear = () => {
    setFilters({
      q: '',
      category: '',
      location: '',
      minBudget: '',
      maxBudget: '',
      sortBy: 'newest'
    });
    setPage(1);
    window.location.reload(); 
  };

  // Pagination Logic
  let paginationItems = [];
  for (let number = 1; number <= totalPages; number++) {
    paginationItems.push(
      <Pagination.Item key={number} active={number === page} onClick={() => setPage(number)}>
        {number}
      </Pagination.Item>,
    );
  }

  return (
    <Row>
      {/* === SIDEBAR FILTERS === */}
      <Col md={3} className="mb-4">
        <Card className="shadow-sm border-0 bg-light">
          <Card.Body>
            <h5 className="mb-3"><FontAwesomeIcon icon={faFilter} className="me-2" /> Filters</h5>
            <Form onSubmit={handleSubmit}>
              
              <Form.Group className="mb-3">
                <Form.Label>Search Keywords</Form.Label>
                <InputGroup>
                  <InputGroup.Text><FontAwesomeIcon icon={faSearch} /></InputGroup.Text>
                  <Form.Control
                    type="text"
                    name="q"
                    placeholder="e.g. React, Logo"
                    value={filters.q}
                    onChange={handleChange}
                  />
                </InputGroup>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Category</Form.Label>
                <Form.Control
                  type="text"
                  name="category"
                  placeholder="Any Category"
                  value={filters.category}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Location</Form.Label>
                <Form.Control
                  type="text"
                  name="location"
                  placeholder="e.g. Remote"
                  value={filters.location}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Label>Budget Range ($)</Form.Label>
              <Row className="mb-3">
                <Col>
                  <Form.Control
                    type="number"
                    name="minBudget"
                    placeholder="Min"
                    value={filters.minBudget}
                    onChange={handleChange}
                  />
                </Col>
                <Col>
                  <Form.Control
                    type="number"
                    name="maxBudget"
                    placeholder="Max"
                    value={filters.maxBudget}
                    onChange={handleChange}
                  />
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Sort By</Form.Label>
                <Form.Select name="sortBy" value={filters.sortBy} onChange={handleChange}>
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="highest_budget">Highest Budget</option>
                  <option value="lowest_budget">Lowest Budget</option>
                </Form.Select>
              </Form.Group>

              <div className="d-grid gap-2">
                <Button variant="primary" type="submit">
                  Apply Filters
                </Button>
                <Button variant="outline-secondary" onClick={handleClear} size="sm">
                  <FontAwesomeIcon icon={faUndo} className="me-1" /> Clear
                </Button>
              </div>

            </Form>
          </Card.Body>
        </Card>
      </Col>

      {/* === RESULTS COLUMN === */}
      <Col md={9}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="mb-0">Job Listings</h4>
          <span className="text-muted">{totalJobs} jobs found</span>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <AlertMessage variant="danger">{error}</AlertMessage>
        ) : (
          <>
            {jobs.length > 0 ? (
              jobs.map((job) => <JobCard key={job.id} job={job} />)
            ) : (
              <div className="text-center py-5">
                <h5>No jobs found matching your criteria.</h5>
                <p>Try adjusting your filters or search terms.</p>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="d-flex justify-content-center mt-4">
                <Pagination>
                  <Pagination.Prev 
                    onClick={() => setPage(prev => Math.max(prev - 1, 1))} 
                    disabled={page === 1}
                  />
                  {paginationItems}
                  <Pagination.Next 
                    onClick={() => setPage(prev => Math.min(prev + 1, totalPages))} 
                    disabled={page === totalPages}
                  />
                </Pagination>
              </div>
            )}
          </>
        )}
      </Col>
    </Row>
  );
};

export default JobListings;