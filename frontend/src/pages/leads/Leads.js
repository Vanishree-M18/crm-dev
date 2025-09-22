import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Form, InputGroup, Spinner, Alert, Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { leadAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import LeadForm from '../../components/leads/LeadForm';

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchLeads();
  }, [currentPage, statusFilter]);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: currentPage,
        limit: 10,
        status: statusFilter,
        sort: '-createdAt'
      };

      const response = await leadAPI.getAllLeads(params);
      setLeads(response.data.data.leads);
      setTotalPages(response.data.data.pagination.totalPages);
    } catch (err) {
      console.error('Fetch leads error:', err);
      setError('Failed to load leads');
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    // Note: Search would need to be implemented on the backend
  };

  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleAddLead = () => {
    setEditingLead(null);
    setShowModal(true);
  };

  const handleEditLead = (lead) => {
    setEditingLead(lead);
    setShowModal(true);
  };

  const handleDeleteLead = async (id) => {
    if (!window.confirm('Are you sure you want to delete this lead?')) {
      return;
    }

    try {
      setDeletingId(id);
      await leadAPI.deleteLead(id);
      toast.success('Lead deleted successfully');
      fetchLeads();
    } catch (err) {
      console.error('Delete lead error:', err);
      toast.error('Failed to delete lead');
    } finally {
      setDeletingId(null);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingLead(null);
  };

  const handleLeadSaved = () => {
    setShowModal(false);
    setEditingLead(null);
    fetchLeads();
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      New: { variant: 'secondary', class: 'badge-new' },
      Contacted: { variant: 'info', class: 'badge-contacted' },
      Converted: { variant: 'success', class: 'badge-converted' },
      Lost: { variant: 'danger', class: 'badge-lost' }
    };

    const config = statusConfig[status] || statusConfig.New;
    return (
      <Badge className={config.class}>
        {status}
      </Badge>
    );
  };

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      Low: { variant: 'secondary', class: 'badge-low' },
      Medium: { variant: 'warning', class: 'badge-medium' },
      High: { variant: 'danger', class: 'badge-high' }
    };

    const config = priorityConfig[priority] || priorityConfig.Medium;
    return (
      <Badge className={config.class}>
        {priority}
      </Badge>
    );
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <Button
          key={i}
          variant={i === currentPage ? 'primary' : 'outline-primary'}
          size="sm"
          className="me-1"
          onClick={() => handlePageChange(i)}
        >
          {i}
        </Button>
      );
    }

    return (
      <div className="d-flex justify-content-center align-items-center">
        <Button
          variant="outline-primary"
          size="sm"
          className="me-1"
          disabled={currentPage === 1}
          onClick={() => handlePageChange(currentPage - 1)}
        >
          Previous
        </Button>
        {pages}
        <Button
          variant="outline-primary"
          size="sm"
          className="ms-1"
          disabled={currentPage === totalPages}
          onClick={() => handlePageChange(currentPage + 1)}
        >
          Next
        </Button>
      </div>
    );
  };

  if (loading && leads.length === 0) {
    return (
      <Container className="py-4">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading leads...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <h2 className="fw-bold text-primary mb-0">
            <i className="bi bi-graph-up me-2"></i>
            Leads
          </h2>
          <p className="text-muted">Manage your sales leads and opportunities</p>
        </Col>
        <Col xs="auto">
          <Button variant="primary" onClick={handleAddLead}>
            <i className="bi bi-plus me-1"></i>
            Add Lead
          </Button>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" className="mb-4">
          <Alert.Heading>Error Loading Leads</Alert.Heading>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={fetchLeads}>
            Try Again
          </Button>
        </Alert>
      )}

      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white border-bottom">
          <Row className="align-items-center">
            <Col md={4}>
              <h5 className="mb-0 fw-semibold">Lead List</h5>
            </Col>
            <Col md={4}>
              <Form.Select
                value={statusFilter}
                onChange={(e) => handleStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Converted">Converted</option>
                <option value="Lost">Lost</option>
              </Form.Select>
            </Col>
            <Col md={4}>
              <InputGroup>
                <InputGroup.Text>
                  <i className="bi bi-search"></i>
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search leads..."
                  value={searchTerm}
                  onChange={handleSearch}
                />
              </InputGroup>
            </Col>
          </Row>
        </Card.Header>

        <Card.Body className="p-0">
          {leads.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-graph-up text-muted" style={{ fontSize: '3rem' }}></i>
              <h5 className="mt-3 text-muted">No leads found</h5>
              <p className="text-muted">
                {statusFilter !== 'All' ? 'Try adjusting your status filter' : 'Get started by adding your first lead'}
              </p>
              {statusFilter === 'All' && (
                <Button variant="primary" onClick={handleAddLead}>
                  <i className="bi bi-plus me-1"></i>
                  Add Lead
                </Button>
              )}
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Value</th>
                    <th>Created</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead._id}>
                      <td>
                        <div>
                          <div className="fw-semibold">{lead.title}</div>
                          {lead.description && (
                            <small className="text-muted">
                              {lead.description.length > 50 
                                ? `${lead.description.substring(0, 50)}...` 
                                : lead.description
                              }
                            </small>
                          )}
                        </div>
                      </td>
                      <td>
                        <Link
                          to={`/customers/${lead.customer?._id || lead.customerId}`}
                          className="text-decoration-none fw-semibold"
                        >
                          {lead.customer?.name || 'Unknown Customer'}
                        </Link>
                        {lead.customer?.company && (
                          <div className="small text-muted">{lead.customer.company}</div>
                        )}
                      </td>
                      <td>{getStatusBadge(lead.status)}</td>
                      <td>{getPriorityBadge(lead.priority)}</td>
                      <td>${lead.value?.toLocaleString() || '0'}</td>
                      <td>{format(new Date(lead.createdAt), 'MMM dd, yyyy')}</td>
                      <td className="text-center">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-1"
                          onClick={() => handleEditLead(lead)}
                        >
                          <i className="bi bi-pencil"></i>
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteLead(lead._id)}
                          disabled={deletingId === lead._id}
                        >
                          {deletingId === lead._id ? (
                            <Spinner size="sm" animation="border" />
                          ) : (
                            <i className="bi bi-trash"></i>
                          )}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>

        {leads.length > 0 && (
          <Card.Footer className="bg-white border-top">
            {renderPagination()}
          </Card.Footer>
        )}
      </Card>

      {/* Lead Modal */}
      <Modal show={showModal} onHide={handleModalClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingLead ? 'Edit Lead' : 'Add New Lead'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <LeadForm
            lead={editingLead}
            onSave={handleLeadSaved}
            onCancel={handleModalClose}
          />
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Leads;
