import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { customerAPI, leadAPI } from '../utils/api';
import { toast } from 'react-toastify';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    customers: { totalCustomers: 0, recentCustomers: 0 },
    leads: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [customerStats, leadStats] = await Promise.all([
        customerAPI.getCustomerStats(),
        leadAPI.getLeadStats()
      ]);

      setStats({
        customers: customerStats.data.data.customers,
        leads: leadStats.data.data.stats
      });
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
      setError('Failed to load dashboard data');
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Prepare chart data
  const leadStatusData = {
    labels: stats.leads.map(lead => lead._id || 'Unknown'),
    datasets: [
      {
        data: stats.leads.map(lead => lead.count),
        backgroundColor: [
          '#6c757d', // New - Gray
          '#17a2b8', // Contacted - Info
          '#28a745', // Converted - Success
          '#dc3545'  // Lost - Danger
        ],
        borderWidth: 2,
        borderColor: '#fff'
      }
    ]
  };

  const leadValueData = {
    labels: stats.leads.map(lead => lead._id || 'Unknown'),
    datasets: [
      {
        label: 'Total Value ($)',
        data: stats.leads.map(lead => lead.totalValue || 0),
        backgroundColor: '#007bff',
        borderColor: '#0056b3',
        borderWidth: 1
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      }
    }
  };

  const pieOptions = {
    ...chartOptions,
    plugins: {
      ...chartOptions.plugins,
      legend: {
        position: 'right'
      }
    }
  };

  if (loading) {
    return (
      <Container className="py-4">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading dashboard...</p>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-4">
        <Alert variant="danger">
          <Alert.Heading>Error Loading Dashboard</Alert.Heading>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={fetchDashboardData}>
            Try Again
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <h2 className="fw-bold text-primary mb-0">
            <i className="bi bi-speedometer2 me-2"></i>
            Dashboard
          </h2>
          <p className="text-muted">Welcome to your CRM dashboard</p>
        </Col>
      </Row>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={6} lg={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body className="text-center">
              <div className="text-primary mb-2">
                <i className="bi bi-people-fill" style={{ fontSize: '2rem' }}></i>
              </div>
              <h3 className="fw-bold mb-1">{stats.customers.totalCustomers}</h3>
              <p className="text-muted mb-0">Total Customers</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body className="text-center">
              <div className="text-success mb-2">
                <i className="bi bi-person-plus-fill" style={{ fontSize: '2rem' }}></i>
              </div>
              <h3 className="fw-bold mb-1">{stats.customers.recentCustomers}</h3>
              <p className="text-muted mb-0">New This Month</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body className="text-center">
              <div className="text-info mb-2">
                <i className="bi bi-graph-up" style={{ fontSize: '2rem' }}></i>
              </div>
              <h3 className="fw-bold mb-1">
                {stats.leads.reduce((sum, lead) => sum + (lead.count || 0), 0)}
              </h3>
              <p className="text-muted mb-0">Total Leads</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body className="text-center">
              <div className="text-warning mb-2">
                <i className="bi bi-currency-dollar" style={{ fontSize: '2rem' }}></i>
              </div>
              <h3 className="fw-bold mb-1">
                ${stats.leads.reduce((sum, lead) => sum + (lead.totalValue || 0), 0).toLocaleString()}
              </h3>
              <p className="text-muted mb-0">Total Value</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Charts */}
      <Row className="mb-4">
        <Col lg={6} className="mb-4">
          <Card className="h-100 border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <h5 className="mb-0 fw-semibold">
                <i className="bi bi-pie-chart me-2"></i>
                Leads by Status
              </h5>
            </Card.Header>
            <Card.Body>
              <div style={{ height: '300px' }}>
                <Pie data={leadStatusData} options={pieOptions} />
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6} className="mb-4">
          <Card className="h-100 border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <h5 className="mb-0 fw-semibold">
                <i className="bi bi-bar-chart me-2"></i>
                Lead Values by Status
              </h5>
            </Card.Header>
            <Card.Body>
              <div style={{ height: '300px' }}>
                <Bar data={leadValueData} options={chartOptions} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row>
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <h5 className="mb-0 fw-semibold">
                <i className="bi bi-lightning me-2"></i>
                Quick Actions
              </h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={4} className="mb-3">
                  <Button
                    as={Link}
                    to="/customers"
                    variant="outline-primary"
                    className="w-100 h-100 d-flex flex-column align-items-center justify-content-center py-4"
                  >
                    <i className="bi bi-person-plus-fill mb-2" style={{ fontSize: '2rem' }}></i>
                    <span className="fw-semibold">Add Customer</span>
                  </Button>
                </Col>
                <Col md={4} className="mb-3">
                  <Button
                    as={Link}
                    to="/leads"
                    variant="outline-success"
                    className="w-100 h-100 d-flex flex-column align-items-center justify-content-center py-4"
                  >
                    <i className="bi bi-graph-up mb-2" style={{ fontSize: '2rem' }}></i>
                    <span className="fw-semibold">Manage Leads</span>
                  </Button>
                </Col>
                <Col md={4} className="mb-3">
                  <Button
                    as={Link}
                    to="/customers"
                    variant="outline-info"
                    className="w-100 h-100 d-flex flex-column align-items-center justify-content-center py-4"
                  >
                    <i className="bi bi-people mb-2" style={{ fontSize: '2rem' }}></i>
                    <span className="fw-semibold">View Customers</span>
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;
