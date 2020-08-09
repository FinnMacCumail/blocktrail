export default class User {
  constructor(username, email, password, roles, installations) {
    this.username = username;
    this.email = email;
    this.password = password;
    this.roles = roles;
    this.installations = installations
  }
}
