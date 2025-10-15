import { Octokit } from '@octokit/rest';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=github',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('GitHub not connected');
  }
  return accessToken;
}

async function getGitHubClient() {
  const accessToken = await getAccessToken();
  return new Octokit({ auth: accessToken });
}

async function createRepository(repoName: string, description: string, isPrivate: boolean = false) {
  try {
    const octokit = await getGitHubClient();
    
    // Get authenticated user
    const { data: user } = await octokit.users.getAuthenticated();
    console.log(`✅ Authenticated as: ${user.login}`);
    
    // Create repository
    const { data: repo } = await octokit.repos.createForAuthenticatedUser({
      name: repoName,
      description: description,
      private: isPrivate,
      auto_init: false,
    });
    
    console.log(`\n✅ Repository created successfully!`);
    console.log(`📦 Repository: ${repo.html_url}`);
    console.log(`🔗 Clone URL: ${repo.clone_url}`);
    console.log(`🔗 HTTPS URL: ${repo.html_url}.git`);
    
    return repo;
  } catch (error: any) {
    if (error.status === 422) {
      console.error(`\n❌ Repository "${repoName}" already exists in your account.`);
      console.error(`   Please choose a different name or delete the existing repository.`);
    } else {
      console.error(`\n❌ Error creating repository:`, error.message);
    }
    throw error;
  }
}

async function main() {
  const repoName = process.argv[2] || 'neural-nexus';
  const description = process.argv[3] || '🧠 Neural Nexus - AI Training Lab for dataset curation and model fine-tuning';
  const isPrivate = process.argv[4] === 'private';
  
  console.log(`\n🚀 Creating GitHub repository...`);
  console.log(`📝 Name: ${repoName}`);
  console.log(`📄 Description: ${description}`);
  console.log(`🔒 Visibility: ${isPrivate ? 'Private' : 'Public'}`);
  console.log('');
  
  const repo = await createRepository(repoName, description, isPrivate);
  
  console.log(`\n📋 Next steps:`);
  console.log(`\n1. Use Replit's Git pane to configure the remote:`);
  console.log(`   Remote URL: ${repo.clone_url}`);
  console.log(`\n2. Or use these commands in the Shell:`);
  console.log(`   git remote add origin ${repo.clone_url}`);
  console.log(`   git branch -M main`);
  console.log(`   git add .`);
  console.log(`   git commit -m "Initial commit: Neural Nexus v2.0"`);
  console.log(`   git push -u origin main`);
  console.log(`\n✨ Your Neural Nexus repository is ready!`);
}

main().catch(console.error);
