function authenticationUnavailable() {
  throw new Error('The authentication service is not connected yet. Your information was not sent.');
}

export async function login(credentials) {
  void credentials;
  return authenticationUnavailable();
}

export async function registerCustomer(registration) {
  void registration;
  return authenticationUnavailable();
}

export async function requestPasswordReset(request) {
  void request;
  return authenticationUnavailable();
}
