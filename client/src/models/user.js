export default class User {
  constructor(username, email, password, roles, installation) {
    this.username = username;
    this.email = email;
    this.password = password;
    this.roles = roles;
    this.installation = installation
  }
}
