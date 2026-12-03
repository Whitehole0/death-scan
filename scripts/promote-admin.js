import 'dotenv/config';
import { disconnectPrisma, getPrisma } from '../server/db.js';

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error('Usage: npm run admin:promote -- user@example.com');
  process.exitCode = 1;
} else {
  try {
    const user = await getPrisma().user.update({
      where: { email },
      data: { role: 'ADMIN' },
      select: { id: true, email: true, role: true },
    });
    console.log(`Promoted ${user.email} to ${user.role}.`);
  } catch (error) {
    if (error?.code === 'P2025') {
      console.error('No account exists for that email. Register the account first.');
      process.exitCode = 1;
    } else {
      console.error('Could not promote account:', error.message);
      process.exitCode = 1;
    }
  } finally {
    await disconnectPrisma();
  }
}
