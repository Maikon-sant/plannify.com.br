from sqlalchemy.orm import Session
from app.core.security import hash_password, verify_password, create_access_token
from app.core.exceptions import ConflictError, UnauthorizedError
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserCreate, UserLogin, TokenResponse, UserResponse
from app.models.user import User


class AuthService:
    def __init__(self, db: Session) -> None:
        self.repo = UserRepository(db)

    def register(self, data: UserCreate) -> TokenResponse:
        existing = self.repo.get_by_email(data.email)
        if existing:
            raise ConflictError("E-mail já cadastrado")

        password_hash = hash_password(data.password)
        user = self.repo.create(
            name=data.name,
            email=data.email,
            password_hash=password_hash,
        )
        token = create_access_token({"sub": str(user.id)})
        return TokenResponse(
            access_token=token,
            user=UserResponse.model_validate(user),
        )

    def login(self, data: UserLogin) -> TokenResponse:
        user = self.repo.get_by_email(data.email)
        if not user or not verify_password(data.password, user.password_hash):
            raise UnauthorizedError("E-mail ou senha incorretos")

        token = create_access_token({"sub": str(user.id)})
        return TokenResponse(
            access_token=token,
            user=UserResponse.model_validate(user),
        )

    def get_profile(self, user: User) -> UserResponse:
        return UserResponse.model_validate(user)
