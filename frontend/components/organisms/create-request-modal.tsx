'use client';

import { FormEvent, useState } from 'react';
import { Loader2, MapPin } from 'lucide-react';
import { Button, Input } from '@/components/atoms';
import {
  AlertBanner,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  FormField,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/molecules';
import { ApiClientError, createServiceRequest } from '@/lib/api';
import { SERVICE_CATEGORIES, UAE_CITIES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { ServiceRequest } from '@/types/request';

interface CreateRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (created: ServiceRequest) => void;
}

interface FormErrors {
  title?: string;
  category?: string;
  budget?: string;
  city?: string;
}

/**
 * Organism: Modal dialog with validated B2B service request creation form.
 */
export function CreateRequestModal({
  open,
  onOpenChange,
  onCreated,
}: CreateRequestModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [budget, setBudget] = useState('');
  const [city, setCity] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setTitle('');
    setCategory('');
    setBudget('');
    setCity('');
    setFieldErrors({});
    setApiError(null);
  };

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen && !isSubmitting) {
      resetForm();
    }
    onOpenChange(nextOpen);
  };

  const validate = (): FormErrors => {
    const errors: FormErrors = {};
    const trimmedTitle = title.trim();
    const trimmedCity = city.trim();
    const numericBudget = Number(budget);

    if (!trimmedTitle) {
      errors.title = 'Please enter a descriptive request title.';
    } else if (trimmedTitle.length > 200) {
      errors.title = 'Title must not exceed 200 characters.';
    }

    if (!category) {
      errors.category = 'Please select a service category.';
    }

    if (!budget.trim()) {
      errors.budget = 'Please enter an estimated budget in AED.';
    } else if (Number.isNaN(numericBudget) || numericBudget <= 0) {
      errors.budget = 'Budget must be a positive number greater than 0 AED.';
    }

    if (!trimmedCity) {
      errors.city = 'Please enter or select a UAE city.';
    }

    return errors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError(null);

    const errors = validate();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createServiceRequest({
        title: title.trim(),
        category,
        budget: Number(budget),
        city: city.trim(),
      });
      resetForm();
      onOpenChange(false);
      onCreated(created);
    } catch (error) {
      if (error instanceof ApiClientError) {
        setApiError(error.details.join(' '));
      } else {
        setApiError('An unexpected error occurred while submitting your request.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-[#17212B]">
            Add Service Request
          </DialogTitle>
          <DialogDescription>
            Submit a B2B service requirement to receive competitive quotations
            from verified UAE providers.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="mt-2 space-y-4">
          {apiError && <AlertBanner variant="error" message={apiError} />}

          <FormField
            htmlFor="request-title"
            label="Title"
            required
            error={fieldErrors.title}
          >
            <Input
              id="request-title"
              name="title"
              type="text"
              placeholder="e.g., Website Development for Startup"
              value={title}
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.title)}
              onChange={(e) => {
                setTitle(e.target.value);
                if (fieldErrors.title) {
                  setFieldErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
            />
          </FormField>

          <FormField
            htmlFor="request-category"
            label="Category"
            required
            error={fieldErrors.category}
          >
            <Select
              value={category}
              disabled={isSubmitting}
              onValueChange={(value) => {
                setCategory(value);
                if (fieldErrors.category) {
                  setFieldErrors((prev) => ({ ...prev, category: undefined }));
                }
              }}
            >
              <SelectTrigger
                id="request-category"
                aria-invalid={Boolean(fieldErrors.category)}
              >
                <SelectValue placeholder="Select a service category" />
              </SelectTrigger>
              <SelectContent>
                {SERVICE_CATEGORIES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            htmlFor="request-budget"
            label="Estimated Budget (AED)"
            required
            error={fieldErrors.budget}
          >
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#64748B]">
                AED
              </span>
              <Input
                id="request-budget"
                name="budget"
                type="number"
                min="1"
                step="any"
                placeholder="5000"
                className="pl-12"
                value={budget}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.budget)}
                onChange={(e) => {
                  setBudget(e.target.value);
                  if (fieldErrors.budget) {
                    setFieldErrors((prev) => ({ ...prev, budget: undefined }));
                  }
                }}
              />
            </div>
          </FormField>

          <FormField
            htmlFor="request-city"
            required
            error={fieldErrors.city}
            className="space-y-2 rounded-md border border-[#E5E7EB] bg-[#F8FAF9] p-3.5"
            labelClassName="inline-flex items-center gap-1.5"
            label={
              <>
                <MapPin className="h-3.5 w-3.5 text-[#046D31]" />
                <span>City (UAE)</span>
              </>
            }
          >
            <Input
              id="request-city"
              name="city"
              type="text"
              list="uae-cities-list"
              placeholder="Type or select a UAE city (e.g., Dubai)"
              value={city}
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.city)}
              onChange={(e) => {
                setCity(e.target.value);
                if (fieldErrors.city) {
                  setFieldErrors((prev) => ({ ...prev, city: undefined }));
                }
              }}
            />
            <datalist id="uae-cities-list">
              {UAE_CITIES.map((uaeCity) => (
                <option key={uaeCity} value={uaeCity} />
              ))}
            </datalist>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {UAE_CITIES.map((uaeCity) => {
                const isSelected =
                  city.trim().toLowerCase() === uaeCity.toLowerCase();
                return (
                  <button
                    key={uaeCity}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      setCity(uaeCity);
                      if (fieldErrors.city) {
                        setFieldErrors((prev) => ({ ...prev, city: undefined }));
                      }
                    }}
                    className={cn(
                      'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                      isSelected
                        ? 'border-[#046D31] bg-[#EEF9F0] text-[#046D31]'
                        : 'border-[#E5E7EB] bg-white text-[#64748B] hover:border-[#046D31]/40 hover:text-[#046D31]',
                    )}
                  >
                    {uaeCity}
                  </button>
                );
              })}
            </div>
          </FormField>

          <div className="flex flex-col-reverse gap-2.5 border-t border-[#E5E7EB] pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              disabled={isSubmitting}
              onClick={() => handleClose(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Request</span>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
