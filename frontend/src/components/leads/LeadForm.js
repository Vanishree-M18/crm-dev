import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { leadAPI, customerAPI } from '../../utils/api';
import { toast } from 'react-toastify';

const LeadForm = ({ lead, customerId, onSave, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [loadingCustomers, setLoadingCustomers] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    defaultValues: lead || {
      status: 'New',
      priority: 'Medium'
    }
  });

  useEffect(() => {
    if (lead) {
      reset(lead);
    }
  }, [lead, reset]);

  useEffect(() => {
    if (!customerId) {
      (async () => {
        try {
          setLoadingCustomers(true);
          const [customersResp, leadsResp] = await Promise.all([
            customerAPI.getCustomers({ page: 1, limit: 1000, sort: '-createdAt' }),
            leadAPI.getAllLeads({ page: 1, limit: 1000, status: 'All', sort: '-createdAt' })
          ]);

          const allCustomers = customersResp.data.data.customers || [];
          const existingLeads = leadsResp.data.data.leads || [];
          const customerIdsWithLeads = new Set(
            existingLeads
              .map(l => l.customer?._id || l.customerId)
              .filter(Boolean)
              .map(String)
          );

          // Exclude customers that already have at least one lead
          const availableCustomers = allCustomers.filter(c => !customerIdsWithLeads.has(String(c._id)));
          setCustomers(availableCustomers);
        } catch (e) {
          setCustomers([]);
        } finally {
          setLoadingCustomers(false);
        }
      })();
    }
  }, [customerId]);

  // no-op

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError(null);

      if (lead) {
        // Update existing lead
        await leadAPI.updateLead(lead._id, data);
        toast.success('Lead updated successfully');
      } else {
        // Create new lead
        const leadData = {
          ...data,
          customerId: customerId || data.customerId
        };
        await leadAPI.createLead(leadData);
        toast.success('Lead created successfully');
      }

      onSave();
    } catch (err) {
      console.error('Save lead error:', err);
      const errorMessage = err.response?.data?.message || 'Failed to save lead';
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

      {!customerId && (
        <Row>
          <Col md={12}>
            <Form.Group className="mb-3">
              <Form.Label>Customer *</Form.Label>
              <Form.Select
                disabled={loadingCustomers}
                {...register('customerId', {
                  required: 'Customer is required'
                })}
                isInvalid={errors.customerId}
                defaultValue=""
              >
                <option value="" disabled>
                  {loadingCustomers ? 'Loading customers...' : 'Select a customer'}
                </option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}{c.company ? ` — ${c.company}` : ''}
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">
                {errors.customerId?.message}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>
      )}

      <Row>
        <Col md={8}>
          <Form.Group className="mb-3">
            <Form.Label>Title *</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter lead title"
              {...register('title', {
                required: 'Title is required',
                minLength: {
                  value: 3,
                  message: 'Title must be at least 3 characters'
                },
                maxLength: {
                  value: 100,
                  message: 'Title cannot exceed 100 characters'
                }
              })}
              isInvalid={errors.title}
            />
            <Form.Control.Feedback type="invalid">
              {errors.title?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col md={4}>
          <Form.Group className="mb-3">
            <Form.Label>Value *</Form.Label>
            <Form.Control
              type="number"
              placeholder="0.00"
              step="0.01"
              min="0"
              {...register('value', {
                required: 'Value is required',
                min: {
                  value: 0,
                  message: 'Value cannot be negative'
                },
                max: {
                  value: 10000000,
                  message: 'Value cannot exceed 10,000,000'
                }
              })}
              isInvalid={errors.value}
            />
            <Form.Control.Feedback type="invalid">
              {errors.value?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Status</Form.Label>
            <Form.Select
              {...register('status')}
              isInvalid={errors.status}
            >
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Converted">Converted</option>
              <option value="Lost">Lost</option>
            </Form.Select>
            <Form.Control.Feedback type="invalid">
              {errors.status?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Priority</Form.Label>
            <Form.Select
              {...register('priority')}
              isInvalid={errors.priority}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </Form.Select>
            <Form.Control.Feedback type="invalid">
              {errors.priority?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Source</Form.Label>
            <Form.Control
              type="text"
              placeholder="e.g., Website, Referral, Cold Call"
              {...register('source', {
                maxLength: {
                  value: 50,
                  message: 'Source cannot exceed 50 characters'
                }
              })}
              isInvalid={errors.source}
            />
            <Form.Control.Feedback type="invalid">
              {errors.source?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Expected Close Date</Form.Label>
            <Form.Control
              type="date"
              {...register('expectedCloseDate')}
              isInvalid={errors.expectedCloseDate}
            />
            <Form.Control.Feedback type="invalid">
              {errors.expectedCloseDate?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="mb-3">
        <Form.Label>Description</Form.Label>
        <Form.Control
          as="textarea"
          rows={3}
          placeholder="Enter lead description"
          {...register('description', {
            maxLength: {
              value: 1000,
              message: 'Description cannot exceed 1000 characters'
            }
          })}
          isInvalid={errors.description}
        />
        <Form.Control.Feedback type="invalid">
          {errors.description?.message}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Notes</Form.Label>
        <Form.Control
          as="textarea"
          rows={2}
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
              {lead ? 'Updating...' : 'Creating...'}
            </>
          ) : (
            lead ? 'Update Lead' : 'Create Lead'
          )}
        </Button>
      </div>
    </Form>
  );
};

export default LeadForm;
