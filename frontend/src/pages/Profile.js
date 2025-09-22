import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Spinner, Tabs, Tab, Badge } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
    reset: resetProfile
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || ''
    }
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword,
    watch
  } = useForm();

  const currentPassword = watch('currentPassword');
  const newPassword = watch('newPassword');

  const onProfileSubmit = async (data) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess('');

      const result = await updateProfile(data);
      
      if (result.success) {
        setSuccess('Profile updated successfully');
        toast.success('Profile updated successfully');
      } else {
        setError(result.error);
        toast.error(result.error);
      }
    } catch (err) {
      console.error('Profile update error:', err);
      setError('An unexpected error occurred');
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess('');

      const result = await changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      });
      
      if (result.success) {
        setSuccess('Password changed successfully');
        toast.success('Password changed successfully');
        resetPassword();
      } else {
        setError(result.error);
        toast.error(result.error);
      }
    } catch (err) {
      console.error('Password change error:', err);
      setError('An unexpected error occurred');
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <h2 className="fw-bold text-primary mb-0">
            <i className="bi bi-person-circle me-2"></i>
            Profile Settings
          </h2>
          <p className="text-muted">Manage your account settings and preferences</p>
        </Col>
      </Row>

      <Row>
        <Col lg={8}>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <Tabs defaultActiveKey="profile" className="mb-4">
                {/* Profile Information Tab */}
                <Tab eventKey="profile" title="Profile Information">
                  <div className="mt-3">
                    {error && (
                      <Alert variant="danger" className="mb-3">
                        {error}
                      </Alert>
                    )}

                    {success && (
                      <Alert variant="success" className="mb-3">
                        {success}
                      </Alert>
                    )}

                    <Form onSubmit={handleProfileSubmit}>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Full Name</Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="Enter your full name"
                              {...registerProfile('name', {
                                required: 'Name is required',
                                minLength: {
                                  value: 2,
                                  message: 'Name must be at least 2 characters'
                                },
                                maxLength: {
                                  value: 50,
                                  message: 'Name cannot exceed 50 characters'
                                }
                              })}
                              isInvalid={profileErrors.name}
                            />
                            <Form.Control.Feedback type="invalid">
                              {profileErrors.name?.message}
                            </Form.Control.Feedback>
                          </Form.Group>
                        </Col>

                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Email Address</Form.Label>
                            <Form.Control
                              type="email"
                              placeholder="Enter your email"
                              {...registerProfile('email', {
                                required: 'Email is required',
                                pattern: {
                                  value: /^\S+@\S+$/i,
                                  message: 'Invalid email address'
                                }
                              })}
                              isInvalid={profileErrors.email}
                            />
                            <Form.Control.Feedback type="invalid">
                              {profileErrors.email?.message}
                            </Form.Control.Feedback>
                          </Form.Group>
                        </Col>
                      </Row>

                      <div className="d-flex justify-content-end">
                        <Button
                          type="submit"
                          variant="primary"
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <Spinner size="sm" animation="border" className="me-2" />
                              Updating...
                            </>
                          ) : (
                            'Update Profile'
                          )}
                        </Button>
                      </div>
                    </Form>
                  </div>
                </Tab>

                {/* Change Password Tab */}
                <Tab eventKey="password" title="Change Password">
                  <div className="mt-3">
                    <Form onSubmit={handlePasswordSubmit}>
                      <Form.Group className="mb-3">
                        <Form.Label>Current Password</Form.Label>
                        <Form.Control
                          type="password"
                          placeholder="Enter your current password"
                          {...registerPassword('currentPassword', {
                            required: 'Current password is required'
                          })}
                          isInvalid={passwordErrors.currentPassword}
                        />
                        <Form.Control.Feedback type="invalid">
                          {passwordErrors.currentPassword?.message}
                        </Form.Control.Feedback>
                      </Form.Group>

                      <Form.Group className="mb-3">
                        <Form.Label>New Password</Form.Label>
                        <Form.Control
                          type="password"
                          placeholder="Enter your new password"
                          {...registerPassword('newPassword', {
                            required: 'New password is required',
                            minLength: {
                              value: 6,
                              message: 'Password must be at least 6 characters'
                            },
                            maxLength: {
                              value: 128,
                              message: 'Password cannot exceed 128 characters'
                            }
                          })}
                          isInvalid={passwordErrors.newPassword}
                        />
                        <Form.Control.Feedback type="invalid">
                          {passwordErrors.newPassword?.message}
                        </Form.Control.Feedback>
                      </Form.Group>

                      <Form.Group className="mb-3">
                        <Form.Label>Confirm New Password</Form.Label>
                        <Form.Control
                          type="password"
                          placeholder="Confirm your new password"
                          {...registerPassword('confirmPassword', {
                            required: 'Please confirm your password',
                            validate: value => value === newPassword || 'Passwords do not match'
                          })}
                          isInvalid={passwordErrors.confirmPassword}
                        />
                        <Form.Control.Feedback type="invalid">
                          {passwordErrors.confirmPassword?.message}
                        </Form.Control.Feedback>
                      </Form.Group>

                      <div className="d-flex justify-content-end">
                        <Button
                          type="submit"
                          variant="primary"
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <Spinner size="sm" animation="border" className="me-2" />
                              Changing...
                            </>
                          ) : (
                            'Change Password'
                          )}
                        </Button>
                      </div>
                    </Form>
                  </div>
                </Tab>
              </Tabs>
            </Card.Body>
          </Card>
        </Col>

        {/* User Info Sidebar */}
        <Col lg={4}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <h5 className="mb-0 fw-semibold">
                <i className="bi bi-info-circle me-2"></i>
                Account Information
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="text-center mb-3">
                <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center" 
                     style={{ width: '80px', height: '80px', fontSize: '2rem' }}>
                  <i className="bi bi-person-fill"></i>
                </div>
                <h5 className="mt-3 mb-1">{user?.name}</h5>
                <p className="text-muted mb-0">{user?.email}</p>
              </div>

              <hr />

              <div className="mb-3">
                <h6 className="text-muted mb-1">Role</h6>
                <Badge 
                  bg={user?.role === 'admin' ? 'danger' : 'primary'}
                  className="text-capitalize"
                >
                  {user?.role}
                </Badge>
              </div>

              <div className="mb-3">
                <h6 className="text-muted mb-1">Member Since</h6>
                <p className="mb-0">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
                </p>
              </div>

              <div className="mb-0">
                <h6 className="text-muted mb-1">Account Status</h6>
                <Badge bg="success">Active</Badge>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Profile;
