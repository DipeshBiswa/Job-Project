
from app.Model.user import User
from pymongo.errors import DuplicateKeyError
from pwdlib import PasswordHash
from app.Schema.user_schema import UserCreate, UserResponse, UserLogin

from app.Service.jwt_service import create_access_token
from app.Service.exceptions import (
    EmailAlreadyRegisteredError,
    EmailNotFoundError,
    IncorrectPasswordError,
)


"""
Class for basic form of authentation, login will return a JWT token and register will register the user to the database

"""

"""
password hasher
"""
password_hasher = PasswordHash.recommended()



class AuthService:

    """
    @Param: user
    @return: UserSchema for the client

    """
    def to_response(self, user:User) -> UserResponse:
            return UserResponse(
                id = str(user.id),
                firstName = user.firstName,
                lastName = user.lastName,
                email = user.email
    
            )

    """
    controller function to login 
    
    @Param: UserLogin{password and email from client side}
    @Return: token 
    """
    async def login(self, data: UserLogin):
            email = data.email.lower()
            existingUser = await User.find_one(User.email == email)

            if not existingUser:
                  raise EmailNotFoundError()
            
            existPassword = password_hasher.verify(data.password, existingUser.password_hash)


            if not existPassword:
                  raise IncorrectPasswordError()

            token = create_access_token(str(existingUser.id))

            return {
                  "access_token": token,
                  "token_type": "bearer"}
            

    
    """
    Controller function to create a user 

    @Param: data (user data that is being created)
    @Return: UserResponse (user that has been created)
    """
    async def register(self, data: UserCreate):
            email = data.email.lower()
            existing = await User.find_one(User.email == email)
    
            if existing:
                raise EmailAlreadyRegisteredError()

            user = User(
                firstName=data.firstName,
                lastName=data.lastName,
                email=email,
                password_hash=password_hasher.hash(data.password)
            )
            try:
                await user.insert()
            except DuplicateKeyError:
                raise EmailAlreadyRegisteredError()
    
            return self.to_response(user)
    

        
    

    
