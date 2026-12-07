let injectedClient = null;
let prismaInstance = null;

export async function getDbClient() {
  if (injectedClient) {
    return injectedClient;
  }

  if (!prismaInstance) {
    try {
      const { PrismaClient } = await import('@prisma/client');
      prismaInstance = new PrismaClient();
    } catch {
      const error = new Error(
        'Database client (@prisma/client) belum diinisialisasi. Pastikan Prisma sudah di-setup dan di-generate.'
      );
      error.status = 503;
      throw error;
    }
  }

  return prismaInstance;
}

export function setDbClient(client) {
  injectedClient = client;
}

export function resetDbClient() {
  injectedClient = null;
}
