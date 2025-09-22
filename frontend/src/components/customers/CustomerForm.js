import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { customerAPI } from '../../utils/api';
import { toast } from 'react-toastify';

const CustomerForm = ({ customer, onSave, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    defaultValues: customer || {}
  });

  useEffect(() => {
    if (customer) {
      reset(customer);
    }
  }, [customer, reset]);

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError(null);

      if (customer) {
        // Update existing customer
        await customerAPI.updateCustomer(customer._id, data);
        toast.success('Customer updated successfully');
      } else {
        // Create new customer
        await customerAPI.createCustomer(data);
        toast.success('Customer created successfully');
      }

      onSave();
    } catch (err) {
      console.error('Save customer error:', err);
      const errorMessage = err.response?.data?.message || 'Failed to save customer';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      {error && (
        <Alert variant="danger" className="mb-3">
          {error}
        </Alert>
      )}

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Name *</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter customer name"
              {...register('name', {
                required: 'Name is required',
                minLength: {
                  value: 2,
                  message: 'Name must be at least 2 characters'
                },
                maxLength: {
                  value: 100,
                  message: 'Name cannot exceed 100 characters'
                }
              })}
              isInvalid={errors.name}
            />
            <Form.Control.Feedback type="invalid">
              {errors.name?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Email *</Form.Label>
            <Form.Control
              type="email"
              placeholder="Enter email address"
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^\S+@\S+$/i,
                  message: 'Invalid email address'
                }
              })}
              isInvalid={errors.email}
            />
            <Form.Control.Feedback type="invalid">
              {errors.email?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Phone</Form.Label>
            <Form.Control
              type="tel"
              placeholder="Enter phone number"
              {...register('phone', {
                pattern: {
                  value: /^[\+]?[1-9][\d]{0,15}$/,
                  message: 'Please enter a valid phone number'
                }
              })}
              isInvalid={errors.phone}
            />
            <Form.Control.Feedback type="invalid">
              {errors.phone?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Company</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter company name"
              {...register('company', {
                maxLength: {
                  value: 100,
                  message: 'Company name cannot exceed 100 characters'
                }
              })}
              isInvalid={errors.company}
            />
            <Form.Control.Feedback type="invalid">
              {errors.company?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Street Address</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter street address"
              {...register('address.street', {
                maxLength: {
                  value: 100,
                  message: 'Street address cannot exceed 100 characters'
                }
              })}
              isInvalid={errors.address?.street}
            />
            <Form.Control.Feedback type="invalid">
              {errors.address?.street?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>City</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter city"
              {...register('address.city', {
                maxLength: {
                  value: 50,
                  message: 'City cannot exceed 50 characters'
                }
              })}
              isInvalid={errors.address?.city}
            />
            <Form.Control.Feedback type="invalid">
              {errors.address?.city?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={4}>
          <Form.Group className="mb-3">
            <Form.Label>State</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter state"
              {...register('address.state', {
                maxLength: {
                  value: 50,
                  message: 'State cannot exceed 50 characters'
                }
              })}
              isInvalid={errors.address?.state}
            />
            <Form.Control.Feedback type="invalid">
              {errors.address?.state?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col md={4}>
          <Form.Group className="mb-3">
            <Form.Label>ZIP Code</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter ZIP code"
              {...register('address.zipCode', {
                maxLength: {
                  value: 20,
                  message: 'ZIP code cannot exceed 20 characters'
                }
              })}
              isInvalid={errors.address?.zipCode}
            />
            <Form.Control.Feedback type="invalid">
              {errors.address?.zipCode?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col md={4}>
          <Form.Group className="mb-3">
            <Form.Label>Country</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter country"
              {...register('address.country', {
                maxLength: {
                  value: 50,
                  message: 'Country cannot exceed 50 characters'
                }
              })}
              isInvalid={errors.address?.country}
            />
            <Form.Control.Feedback type="invalid">
              {errors.address?.country?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="mb-3">
        <Form.Label>Notes</Form.Label>
        <Form.Control
          as="textarea"
          rows={3}
          placeholder="Enter any additional notes"
          {...register('notes', {
            maxLength: {
              value: 1000,
              message: 'Notes cannot exceed 1000 characters'
            }
          })}
          isInvalid={errors.notes}
        />
        <Form.Control.Feedback type="invalid">
          {errors.notes?.message}
        </Form.Control.Feedback>
      </Form.Group>

      <div className="d-flex justify-content-end gap-2">
        <Button variant="outline-secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? (
            <>
              <Spinner size="sm" animation="border" className="me-2" />
              {customer ? 'Updating...' : 'Creating...'}
            </>
          ) : (
            customer ? 'Update Customer' : 'Create Customer'
          )}
        </Button>
      </div>
    </Form>
  );
};

export default CustomerForm;
