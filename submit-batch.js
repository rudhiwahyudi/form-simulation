const { submit } = require('./cloud-submit');
const { buildRespondents } = require('./lib/simulation');

// Kirim semua responden langsung (tanpa scheduler), satu per satu.
// Jeda kecil hanya supaya tidak dianggap traffic abnormal oleh Google.
const DELAY_MS = 8000;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  const respondents = buildRespondents();
  const results = [];

  for (const [index, respondent] of respondents.entries()) {
    const label = `${index + 1}/${respondents.length} ${respondent.demographics.nama}`;

    try {
      const result = await submit(respondent.id);

      results.push(result);
      console.log(
        `OK   ${label} | ${result.filled} isian | ${result.submittedAt}`
      );
    } catch (error) {
      results.push({ respondentId: respondent.id, status: 'failed', error: error.message });
      console.error(`GAGAL ${label}: ${error.message}`);
    }

    if (index < respondents.length - 1) await sleep(DELAY_MS);
  }

  const ok = results.filter(item => item.status === 'submitted').length;
  const failed = results.length - ok;

  console.log('');
  console.log(`Selesai: ${ok} berhasil, ${failed} gagal`);

  if (failed) {
    console.log('Responden gagal:');
    results
      .filter(item => item.status === 'failed')
      .forEach(item => console.log(`  ${item.respondentId}: ${item.error}`));
    process.exit(1);
  }
}

main();
