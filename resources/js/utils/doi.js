const DOI_URL_PREFIX = /^https?:\/\/(?:dx\.)?doi\.org\//i;

export function getDoiIdentifier(value) {
    return typeof value === 'string'
        ? value.trim().replace(DOI_URL_PREFIX, '')
        : '';
}

export function normalizeDoi(value) {
    const doi = getDoiIdentifier(value);

    if (!doi) return '';
    if (!/^10\.\d{4,9}\/\S+$/i.test(doi)) {
        throw new Error('Enter a DOI identifier or a doi.org link.');
    }
    if (doi.length > 255) {
        throw new Error('DOI must be 255 characters or fewer.');
    }

    return doi;
}

export function getDoiUrl(value) {
    const doi = typeof value === 'string' ? value.trim() : '';

    if (!doi) return '';
    return /^https?:\/\//i.test(doi) ? doi : `https://doi.org/${doi}`;
}
