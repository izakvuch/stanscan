import { Avatar, Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import type { Page } from '../pages';
import { AVATAR } from '../theme';
import type { Celebrity } from '../types/Celebrity';
import { formatBirthday, formatOccupation } from '../utils/format';
import { computeGrade, gradeBreakdown } from '../utils/grade';
import { getInitials } from '../utils/initials';
import { describeStanding } from '../utils/percentile';
import GradeBreakdown from './GradeBreakdown';
import GradeCircle from './GradeCircle';
import MethodNote from './MethodNote';
import ShareRow from './ShareRow';

interface ProfileInfoProps {
  celebrity: Celebrity;
  celebrities: Celebrity[];
  page: Page;
}

const ProfileInfo = ({ celebrity, celebrities, page }: ProfileInfoProps) => {
  const { id, name, birthday, occupation, bio, sentiment } = celebrity;
  const grade = computeGrade(sentiment);
  const breakdown = gradeBreakdown(sentiment);
  const standing = describeStanding(celebrity, celebrities);

  return (
    <>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 6fr) auto' },
          alignItems: 'center',
          gap: { xs: 2.5, md: 4 },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 2, sm: 3 } }}>
          <Avatar aria-hidden sx={{ ...AVATAR, width: { xs: 72, sm: 112 }, height: { xs: 72, sm: 112 }, fontSize: { xs: '1.75rem', sm: '2.75rem' } }}>
            {getInitials(name)}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.875rem' }, overflowWrap: 'break-word' }}>
              {name}
            </Typography>
            <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>{formatOccupation(occupation)}</Typography>
            <Typography sx={{ color: 'text.secondary' }}>Born {formatBirthday(birthday)}</Typography>
          </Box>
        </Box>

        <Typography sx={{ lineHeight: 1.7 }}>{bio}</Typography>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, alignItems: 'center', gap: { xs: 2, md: 1 } }}>
          <GradeCircle grade={grade} />
          <Box sx={{ textAlign: { xs: 'left', md: 'center' } }}>
            <Typography sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>Headline sentiment</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {grade ? `${grade.score} out of 100` : 'No headlines to grade'}
            </Typography>
            {standing && (
              <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: { md: '18ch' }, textWrap: 'balance' }}>
                {standing}
              </Typography>
            )}
          </Box>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2.5 }}>
        <Button component={RouterLink} to={`/compare/${id}`} variant="contained" disableElevation size="small">
          Compare with someone
        </Button>
        <ShareRow page={page} />
      </Box>
      {breakdown && <GradeBreakdown breakdown={breakdown} />}
      <MethodNote />
    </>
  );
};

export default ProfileInfo;
