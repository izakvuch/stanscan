import { Avatar, Box, Typography } from '@mui/material';
import { AVATAR } from '../theme';
import type { Celebrity } from '../types/Celebrity';
import { formatBirthday, formatOccupation } from '../utils/format';
import { computeGrade, gradeBreakdown } from '../utils/grade';
import { getInitials } from '../utils/initials';
import { describeStanding } from '../utils/percentile';
import GradeBreakdown from './GradeBreakdown';
import MethodNote from './MethodNote';

const GRADE_COLORS: Record<string, string> = { A: '#2e7d32', B: '#1565c0', C: '#b85300', D: '#c62828', F: '#8e1b1b' };

interface ProfileInfoProps {
  celebrity: Celebrity;
  celebrities: Celebrity[];
}

const ProfileInfo = ({ celebrity, celebrities }: ProfileInfoProps) => {
  const { name, birthday, occupation, bio, sentiment } = celebrity;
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
          <Box
            sx={{
              width: { xs: 72, md: 96 },
              height: { xs: 72, md: 96 },
              flexShrink: 0,
              display: 'grid',
              placeItems: 'center',
              borderRadius: '50%',
              bgcolor: grade ? GRADE_COLORS[grade.letter[0]] : 'text.secondary',
              color: '#fff',
              fontSize: grade ? { xs: '1.75rem', md: '2.25rem' } : '1.25rem',
              fontWeight: 600,
            }}
          >
            {grade ? grade.letter : 'N/A'}
          </Box>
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
      {breakdown && <GradeBreakdown breakdown={breakdown} />}
      <MethodNote />
    </>
  );
};

export default ProfileInfo;
