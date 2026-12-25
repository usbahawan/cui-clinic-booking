// Where the bookings are kept. Both versions work the same way:
//   read()                -> { state, version }
//   write(state, version) -> false when somebody else saved after our read()
const blob = require('@vercel/blob');

const FILE = 'clinic/state.json';

// Local runs and tests.
function memoryStorage() {
  let saved = null;
  let current = 0;
  return {
    read: async () => ({ state: structuredClone(saved), version: current }),
    write: async (state, version) => {
      if (version !== current) return false;
      saved = structuredClone(state);
      current += 1;
      return true;
    },
  };
}

// Vercel runs several copies of this API, and they do not share memory, so there the data is one private file.
function blobStorage() {
  const read = async () => {
    const file = await blob.get(FILE, { access: 'private', useCache: false });
    if (!file) return { state: null, version: null };
    return { state: await new Response(file.stream).json(), version: file.blob.etag };
  };

  const write = async (state, version) => {
    try {
      await blob.put(FILE, JSON.stringify(state), {
        access: 'private',
        contentType: 'application/json',
        ...(version ? { ifMatch: version, allowOverwrite: true } : { allowOverwrite: false }),
      });
      return true;
    } catch (error) {
      if (error instanceof blob.BlobPreconditionFailedError) return false;
      if (!version && (await read()).state) return false; // another copy created the file first
      throw error;
    }
  };

  return { read, write };
}

const onVercelBlob = Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

module.exports = onVercelBlob ? blobStorage() : memoryStorage();
