import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert, Tab, Tabs, Modal } from 'react-bootstrap';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { customerAPI, leadAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import CustomerForm from '../../components/customers/CustomerForm';
import LeadForm from '../../components/leads/LeadForm';

const CustomerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [deletingLeadId, setDeletingLeadId] = useState(null);

  useEffect(() => {
    fetchCustomerData();
  }, [id]);

  const fetchCustomerData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [customerResponse, leadsResponse] = await Promise.all([
        customerAPI.getCustomer(id),
        leadAPI.getLeadsByCustomer(id, { limit: 50 })
      ]);

      setCustomer(customerResponse.data.data.customer);
      setLeads(leadsResponse.data.data.leads);
    } catch (err) {
      console.error('Fetch customer detail error:', err);
      setError('Failed to load customer details');
      toast.error('Failed to load customer details');
    } finally {
      setLoading(false);
    }
  };

  const handleEditCustomer = () => {
    setShowCustomerModal(true);
  };

  const handleAddLead = () => {
    setEditingLead(null);
    setShowLeadModal(true);
  };

  const handleEditLead = (lead) => {
    setEditingLead(lead);
    setShowLeadModal(true);
  };

  const handleDeleteLead = async (leadId) => {
    if (!window.confirm('Are you sure you want to delete this lead?')) {
      return;
    }

    try {
      setDeletingLeadId(leadId);
      await leadAPI.deleteLead(leadId);
      toast.success('Lead deleted successfully');
      fetchCustomerData();
    } catch (err) {
      console.error('Delete lead error:', err);
      toast.error('Failed to delete lead');
    } finally {
      setDeletingLeadId(null);
    }
  };

  const handleCustomerSaved = () => {
    setShowCustomerModal(false);
    fetchCustomerData();
  };

  const handleLeadSaved = () => {
    setShowLeadModal(false);
    setEditingLead(null);
    fetchCustomerData();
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

  if (loading) {
    return (
      <Container className="py-4">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading customer details...</p>
        </div>
      </Container>
    );
  }

  if (error || !customer) {
    return (
      <Container className="py-4">
        <Alert variant="danger">
          <Alert.Heading>Error Loading Customer</Alert.Heading>
          <p>{error || 'Customer not found'}</p>
          <Button variant="outline-danger" onClick={() => navigate('/customers')}>
            Back to Customers
          </Button>
        </Alert>
      </Container>
    );
  }

  const totalLeadValue = leads.reduce((sum, lead) => sum + (lead.value || 0), 0);
  const convertedLeads = leads.filter(lead => lead.status === 'Converted').length;

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex align-items-center mb-2">
            <Button
              variant="outline-secondary"
              size="sm"
              className="me-3"
              onClick={() => navigate('/customers')}
            >
              <i className="bi bi-arrow-left"></i> Back
            </Button>
            <h2 className="fw-bold text-primary mb-0">
              <i className="bi bi-person me-2"></i>
              {customer.name}
            </h2>
          </div>
          <p className="text-muted mb-0">{customer.company || 'Individual Customer'}</p>
        </Col>
        <Col xs="auto">
          <Button variant="outline-primary" onClick={handleEditCustomer}>
            <i className="bi bi-pencil me-1"></i>
            Edit Customer
          </Button>
        </Col>
      </Row>

      <Row>
        {/* Customer Information */}
        <Col lg={4} className="mb-4">
          <Card className="h-100 border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <h5 className="mb-0 fw-semibold">
                <i className="bi bi-info-circle me-2"></i>
                Customer Information
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="mb-3">
                <h6 className="text-muted mb-1">Email</h6>
                <a href={`mailto:${customer.email}`} className="text-decoration-none">
                  {customer.email}
                </a>
              </div>

              {customer.phone && (
                <div className="mb-3">
                  <h6 className="text-muted mb-1">Phone</h6>
                  <a href={`tel:${customer.phone}`} className="text-decoration-none">
                    {customer.phone}
                  </a>
                </div>
              )}

              {customer.company && (
                <div className="mb-3">
                  <h6 className="text-muted mb-1">Company</h6>
                  <p className="mb-0">{customer.company}</p>
                </div>
              )}

              {customer.address && (
                <div className="mb-3">
                  <h6 className="text-muted mb-1">Address</h6>
                  <p className="mb-0">
                    {[
                      customer.address.street,
                      customer.address.city,
                      customer.address.state,
                      customer.address.zipCode,
                      customer.address.country
                    ].filter(Boolean).join(', ')}
                  </p>
                </div>
              )}

              {customer.notes && (
                <div className="mb-3">
                  <h6 className="text-muted mb-1">Notes</h6>
                  <p className="mb-0">{customer.notes}</p>
                </div>
              )}

              <div className="mb-0">
                <h6 className="text-muted mb-1">Created</h6>
                <p className="mb-0">{format(new Date(customer.createdAt), 'MMM dd, yyyy')}</p>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Leads Section */}
        <Col lg={8}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0 fw-semibold">
                  <i className="bi bi-graph-up me-2"></i>
                  Leads ({leads.length})
                </h5>
                <Button variant="primary" size="sm" onClick={handleAddLead}>
                  <i className="bi bi-plus me-1"></i>
                  Add Lead
                </Button>
              </div>
            </Card.Header>
            <Card.Body className="p-0">
              {leads.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-graph-up text-muted" style={{ fontSize: '3rem' }}></i>
                  <h5 className="mt-3 text-muted">No leads found</h5>
                  <p className="text-muted">Get started by adding the first lead for this customer</p>
                  <Button variant="primary" onClick={handleAddLead}>
                    <i className="bi bi-plus me-1"></i>
                    Add Lead
                  </Button>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead>
                      <tr>
                        <th>Title</th>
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
                              disabled={deletingLeadId === lead._id}
                            >
                              {deletingLeadId === lead._id ? (
                                <Spinner size="sm" animation="border" />
                              ) : (
                                <i className="bi bi-trash"></i>
                              )}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Lead Summary */}
          {leads.length > 0 && (
            <Row className="mt-3">
              <Col md={4}>
                <Card className="text-center border-0 shadow-sm">
                  <Card.Body>
                    <h4 className="text-primary fw-bold">{leads.length}</h4>
                    <p className="text-muted mb-0">Total Leads</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4}>
                <Card className="text-center border-0 shadow-sm">
                  <Card.Body>
                    <h4 className="text-success fw-bold">{convertedLeads}</h4>
                    <p className="text-muted mb-0">Converted</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4}>
                <Card className="text-center border-0 shadow-sm">
                  <Card.Body>
                    <h4 className="text-warning fw-bold">${totalLeadValue.toLocaleString()}</h4>
                    <p className="text-muted mb-0">Total Value</p>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}
        </Col>
      </Row>

      {/* Customer Edit Modal */}
      <Modal show={showCustomerModal} onHide={() => setShowCustomerModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Customer</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <CustomerForm
            customer={customer}
            onSave={handleCustomerSaved}
            onCancel={() => setShowCustomerModal(false)}
          />
        </Modal.Body>
      </Modal>

      {/* Lead Modal */}
      <Modal show={showLeadModal} onHide={() => setShowLeadModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingLead ? 'Edit Lead' : 'Add New Lead'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <LeadForm
            lead={editingLead}
            customerId={id}
            onSave={handleLeadSaved}
            onCancel={() => setShowLeadModal(false)}
          />
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default CustomerDetail;
