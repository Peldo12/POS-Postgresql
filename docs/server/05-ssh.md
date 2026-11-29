## Checklist

- [ ] install openssh
- [ ] create SSH Key
- [ ] github connected
- [ ] deploy connected

## Steps

```bash
ssh-keygen -t ed25519 -f ~/.ssh/example_ed25519

cat ~/.ssh/example_ed25519.pub

eval$(ssh-agent -s)
ssh-add ~/.ssh/example_ed25519

```

add key on authorized_keys local deploy user

config (optional)

```
Host github.com
     HostName github.com
     User git
     IdentityFile ~/.ssh/github-deploy
     IdentitiesOnly yes
```

## Verification

```
ssh -T git@github.com

Hi user181! You've successfully authenticated

ssh -T deploy@ip

```
