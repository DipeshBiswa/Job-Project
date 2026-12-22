"""
Errors the services raise when a business rule fails.

They say what went wrong, not how to answer it over HTTP: the controllers
catch them and choose the status code and message the client sees.
"""


class EmailAlreadyRegisteredError(Exception):
    """Registering with an email that already has an account."""


class EmailNotFoundError(Exception):
    """Logging in with an email that has no account."""


class IncorrectPasswordError(Exception):
    """Logging in with the wrong password."""


class ProfileAlreadyExistsError(Exception):
    """Creating a profile for a user who already has one."""


class ProfileNotFoundError(Exception):
    """Reading or updating a profile that does not exist."""
