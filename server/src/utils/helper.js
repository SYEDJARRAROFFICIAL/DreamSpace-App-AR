export const getPublicIdFromUrl = (url) => {
    try {
        const parts = url.split('/');
        const publicIdWithExtension = parts.slice(-2).join('/');
        const publicId = publicIdWithExtension.split('.')[0];
        return publicId;
    } catch (error) {
        logger.error('Could not extract public_id from URL:', url);
        return null;
    }
};