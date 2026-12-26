import { Avatar, Box, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { AVATAR } from '../theme';
import type { Celebrity } from '../types/Celebrity';
import { getInitials } from '../utils/initials';

interface AffiliationsProps {
  names: string[];
  celebrities: Celebrity[];
}

const Affiliations = ({ names, celebrities }: AffiliationsProps) => {
  if (names.length === 0) {
    return <Typography sx={{ color: 'text.secondary' }}>No related people are listed.</Typography>;
  }

  return (
    <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: 1.5 }}>
      {names.map(name => {
        const profile = celebrities.find(person => person.name.toLowerCase() === name.toLowerCase());
        return (
          <Box component="li" key={name} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar aria-hidden sx={{ ...AVATAR, width: 44, height: 44, fontSize: '1rem' }}>
              {getInitials(name)}
            </Avatar>
            {profile ? (
              <Link component={RouterLink} to={`/analysis/${profile.id}`} sx={{ fontWeight: 600, py: 1 }}>
                {profile.name}
              </Link>
            ) : (
              <span>{name}</span>
            )}
          </Box>
        );
      })}
    </Box>
  );
};

export default Affiliations;
