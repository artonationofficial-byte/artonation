export interface QuoteRequest {
  userId: string;
  customerName: string;
  customerEmail: string;
  serviceType: string;
  description: string;
  additionalDetails: string;
  budget?: string;
  deadline?: string;
  references?: string;
  createdAt: Date;
}

export interface QuoteRequestPayload {
  customer_name: string;
  customer_email: string;
  customer_id: string;
  service_type: string;
  description: string;
  additional_details: string;
  budget: string;
  deadline: string;
  references: string;
  submitted_at: string;
  image_urls?: string;
}

/**
 * Transforms QuoteRequest to the format expected by EmailJS Contact Us Template
 */
export function transformQuoteRequestForEmail(
  request: Omit<QuoteRequest, 'userId' | 'createdAt'> & {
    userId: string;
  },
): QuoteRequestPayload {
  return {
    customer_name: request.customerName,
    customer_email: request.customerEmail,
    customer_id: request.userId,
    service_type: request.serviceType,
    description: request.description,
    additional_details: request.additionalDetails || 'None provided',
    budget: request.budget || 'Not specified',
    deadline: request.deadline || 'Not specified',
    references: request.references || 'None provided',
    submitted_at: new Date().toLocaleString(),
  };
}

/**
 * Logs a quote request event to Firebase
 * Note: Firebase logging is optional. EmailJS sends notifications directly.
 */
export async function logQuoteRequestEvent(
  request: Omit<QuoteRequest, 'createdAt'>,
): Promise<void> {
  // Firebase logging removed - EmailJS handles all notifications
  // eslint-disable-next-line no-console
  console.log('[Quote Service] Quote request submitted:', {
    customerEmail: request.customerEmail,
    serviceType: request.serviceType,
  });
}
