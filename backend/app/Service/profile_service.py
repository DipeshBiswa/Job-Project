from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.Model.profile import Profile
from app.Schema.profile_schema import ProfileCreate, ProfileResponse
from app.Service.exceptions import ProfileAlreadyExistsError, ProfileNotFoundError


class ProfileService:

    def to_response(self, profile: Profile) -> ProfileResponse:
        return ProfileResponse(
            id=str(profile.id),
            **profile.model_dump(exclude={"id", "userId"})
        )
    async def create_profile(
            self,data:ProfileCreate, userId: PydanticObjectId
    ) -> ProfileResponse:
        existingProfile = await Profile.find_one( Profile.userId == userId)

        if existingProfile:
            raise ProfileAlreadyExistsError()
        profile = Profile(
            userId = userId,
            **data.model_dump()
        )
        try:
            await profile.insert()

        except DuplicateKeyError:
            raise ProfileAlreadyExistsError()
        return self.to_response(profile)

    async def update_profile(
            self, data: ProfileCreate, userId: PydanticObjectId
    ) -> ProfileResponse:
        profile = await Profile.find_one(Profile.userId == userId)

        if profile is None:
            raise ProfileNotFoundError()

        # Replace profile fields only; ownership and document identity stay intact.
        for field in ProfileCreate.model_fields:
            setattr(profile, field, getattr(data, field))
        await profile.replace()
        return self.to_response(profile)

    async def get_profile(
            self,userId: PydanticObjectId
    ) -> ProfileResponse:
        profile = await Profile.find_one(
            Profile.userId == userId
        )

        if profile is None:
            raise ProfileNotFoundError()

        return self.to_response(profile)
